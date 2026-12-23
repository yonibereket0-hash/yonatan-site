import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID, createHmac } from 'node:crypto';
import handler from '../dist/api/inquiry.mjs';

const origin = 'https://example.test';
const id = randomUUID();
const start = {
  action: 'start',
  name: 'Ava',
  email: 'ava@example.com',
  message: 'Build an app',
  _gotcha: '',
};
const verify = { action: 'verify', code: '01234567' };
const secret = 's'.repeat(32);
const config = {
  INQUIRY_FROM_EMAIL: 'site@example.test',
  INQUIRY_TO_EMAIL: 'owner@example.test',
  BREVO_API_KEY: 'test',
  SUPABASE_URL: 'https://auth.test',
  SUPABASE_PUBLISHABLE_KEY: 'test',
  UPSTASH_REDIS_REST_URL: 'https://redis.test',
  UPSTASH_REDIS_REST_TOKEN: 'test',
  INQUIRY_OTP_SECRET: secret,
};
const codeHash = createHmac('sha256', secret)
  .update('verify:' + id + ':' + verify.code)
  .digest('hex');
const delivery = {
  name: start.name,
  email: start.email,
  message: start.message,
  forwardId: randomUUID(),
  codeHash,
};
let calls, responses;
beforeEach((t) => {
  Object.assign(process.env, config);
  calls = [];
  responses = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const data = JSON.parse(options.body);
    const redis = String(url) === config.UPSTASH_REDIS_REST_URL;
    calls.push({
      url: String(url),
      body: redis ? JSON.parse(data.at(-1)) : data,
      op: redis ? data.at(-2) : null,
      ip: redis ? data[4] : null,
    });
    const response = responses.shift();
    if (!response) throw Error('Unexpected call');
    return redis ? Response.json({ result: JSON.stringify(response) }) : response;
  });
});
async function request(body, headers = {}, method = 'POST') {
  const response = await handler.fetch(
    new Request(origin + '/api/inquiry', {
      method,
      headers: {
        origin,
        'content-type': 'application/json',
        'x-inquiry-id': id,
        'x-vercel-forwarded-for': '192.0.2.1',
        ...headers,
      },
      body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
    })
  );
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const data = await response.json();
  if (!data.ok) assert.ok(data.message);
  return { ...data, status: response.status, retry: response.headers.get('retry-after') };
}
test('rejects bad envelopes before reaching providers', async () => {
  assert.equal((await request(null, {}, 'GET')).status, 405);
  for (const [body, headers, status] of [
    [start, { origin: 'https://wrong.test' }, 403],
    [start, { 'content-type': 'text/plain' }, 415],
    [start, { 'x-inquiry-id': 'bad' }, 400],
    ['{', {}, 400],
    ['x'.repeat(24577), {}, 413],
    [start, { 'content-length': '30000' }, 413],
    [{}, {}, 400],
  ]) {
    assert.equal((await request(body, headers)).status, status);
  }
  assert.equal(calls.length, 0);
});
test('strict fields, honeypot and controls', async () => {
  for (const [field, value, code] of [
    ['name', 'a'.repeat(121), 'invalid_name'],
    ['message', 'm'.repeat(3001), 'invalid_message'],
    ['name', 'Ava\r\nBcc: x', 'invalid_name'],
    ['email', 'bad@a..b', 'invalid_email'],
    ['email', 'a'.repeat(255), 'invalid_email'],
    ['email', 'a\0@example.com', 'invalid_email'],
    ['message', {}, 'invalid_message'],
    ['message', ' \n ', 'invalid_message'],
    ['_gotcha', 'bot', 'invalid_request'],
    ['_gotcha', false, 'invalid_request'],
    ['extra', 'x', 'invalid_request'],
  ]) {
    assert.equal((await request({ ...start, [field]: value })).code, code);
  }
  for (const body of [
    { action: 'verify', code: 12345678 },
    { action: 'verify', code: '999999999' },
    { action: 'resend', attemptId: 'bad' },
    { action: 'cancel', code: 'extra' },
  ])
    assert.equal((await request(body)).status, 400);
  assert.equal(calls.length, 0);
});
test('normalizes plain text, hashes the IP and queues only the OTP', async () => {
  responses = [
    { status: 'send_code', data: { email: start.email } },
    Response.json({}),
    { status: 'queued', data: { retryAfter: 60 } },
  ];
  assert.equal((await request({ ...start, name: '  Ava  ', message: '  A\r\nB  ' })).retryAfter, 60);
  assert.deepEqual(
    calls.map((c) => c.op),
    ['start', null, 'code_result']
  );
  assert.equal(calls[0].body.message, 'A\nB');
  assert.equal(calls[0].body.name, 'Ava');
  assert.ok(!calls[0].ip.includes('192.0.2.1'));
  assert.equal(calls[1].url, 'https://auth.test/auth/v1/otp');
  assert.equal(calls[2].body.claim, calls[0].body.claim);
  assert.equal(calls[2].body.accepted, true);
});
test('per-IP keys differ, cooldown and resend use the stored address', async () => {
  responses = [
    { status: 'limited', data: { retryAfter: 42 } },
    { status: 'resend_target', data: start.email },
    { status: 'limited', data: { retryAfter: 10 } },
  ];
  assert.equal((await request(start)).retry, '42');
  const result = await request(
    { action: 'resend', attemptId: randomUUID() },
    { 'x-vercel-forwarded-for': '192.0.2.2' }
  );
  assert.equal(result.status, 429);
  assert.notEqual(calls[0].ip, calls[1].ip);
  assert.deepEqual(
    calls.map((c) => c.op),
    ['start', 'resend_target', 'resend']
  );
});
test('verified matching address delivers once as text, without leaking OTP or session', async () => {
  responses = [
    { status: 'verify_code', data: { email: start.email } },
    Response.json({ user: { email: start.email, email_confirmed_at: 'today' }, access_token: 'private' }),
    { status: 'deliver', data: delivery },
    Response.json({ messageId: 'ok' }, { status: 201 }),
    { status: 'sent' },
  ];
  const result = await request(verify);
  assert.equal(result.ok, true);
  assert.deepEqual(
    calls.map((c) => c.op),
    ['verify', null, 'verify_result', null, 'sent']
  );
  assert.equal(calls[1].url, 'https://auth.test/auth/v1/verify');
  assert.equal(calls[1].body.token, verify.code);
  assert.equal(calls[2].body.outcome, 'verified');
  assert.equal(calls[2].body.codeHash, codeHash);
  assert.equal(calls[3].body.replyTo.email, start.email);
  assert.equal(calls[3].body.headers.idempotencyKey, delivery.forwardId);
  assert.ok(calls[3].body.textContent.endsWith(start.message));
  assert.ok(!calls[3].body.htmlContent);
  assert.ok(!JSON.stringify(result).includes('private'));
});
test('wrong, locked, throttled and mismatched verification cannot deliver', async () => {
  for (const [status, data, outcome, code] of [
    [403, { error_code: 'otp_expired' }, 'invalid_code', 'invalid_code'],
    [403, { code: 'otp_expired' }, 'invalid_code', 'locked'],
    [429, {}, 'verification_limited', 'verification_limited'],
    [
      200,
      { user: { email: 'other@example.com', email_confirmed_at: 'today' } },
      'unavailable',
      'unavailable',
    ],
  ]) {
    responses = [
      { status: 'verify_code', data: { email: start.email } },
      Response.json(data, { status }),
      { status: code },
    ];
    assert.equal((await request(verify)).code, code);
    assert.equal(calls.at(-1).body.outcome, outcome);
  }
  assert.ok(calls.every((c) => !c.url.includes('brevo')));
});
test('both verified and sent retries require a matching fixed-length digest', async () => {
  for (const status of ['deliver', 'sent']) {
    responses = [{ status, data: delivery }];
    assert.equal((await request({ ...verify, code: '00000000' })).code, 'invalid_code');
  }
  assert.equal(calls.length, 2);
  responses = [{ status: 'sent', data: { codeHash } }];
  assert.ok((await request(verify)).ok);
});
test('handles cancel, expiry, missing configuration, Redis outage and delivery retry', async () => {
  responses = [
    { status: 'cancelled' },
    { status: 'expired' },
    { status: 'deliver', data: delivery },
    Response.json({}, { status: 503 }),
  ];
  assert.ok((await request({ action: 'cancel' })).ok);
  assert.equal((await request(verify)).status, 410);
  assert.equal((await request(verify)).code, 'delivery_retry');
  assert.equal((await request(start)).status, 503);
  delete process.env.INQUIRY_OTP_SECRET;
  assert.equal((await request(start)).code, 'unavailable');
  assert.equal(calls.length, 5);
});

test('a delivered message is reported as sent even if saving that state fails', async () => {
  responses = [{ status: 'deliver', data: delivery }, Response.json({ messageId: 'ok' }, { status: 201 })];
  assert.equal((await request(verify)).ok, true);
  assert.equal(calls.at(-1).op, 'sent');
});
