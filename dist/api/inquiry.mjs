import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';

const emailPattern =
  /^[^\s@<>,;:"\\()[\]]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const fields = {
  start: ['name', 'message', 'email', '_gotcha'],
  resend: ['attemptId'],
  verify: ['code'],
  cancel: [],
};
function clean(value, max, multiline = false) {
  if (typeof value !== 'string' || value.length > max) return '';
  const text = value.normalize('NFC').replace(/\r\n?/g, '\n');
  // Keep plain text (including code samples), never interpret it as HTML.
  if (!multiline && /[\n\t\u2028\u2029]/u.test(text)) return '';
  if (/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(text.replace(/[\n\t]/g, ''))) return '';
  return text.trim();
}
function validEmail(value) {
  const local = value.split('@')[0];
  return (
    local.length <= 64 &&
    !local.startsWith('.') &&
    !local.endsWith('.') &&
    !local.includes('..') &&
    emailPattern.test(value)
  );
}

const uuidPattern = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/;
const ttl = 20 * 60;
const resendDelay = 60;

// Claim provider calls in Redis so send, resend and verify cannot race on one inquiry.
const transition = `
  local key, ipKey, emailKey = KEYS[1], KEYS[2], KEYS[3]
  local action, input = ARGV[1], cjson.decode(ARGV[2])
  local raw = redis.call('GET', key)
  local record = raw and cjson.decode(raw)
  local function result(status, data)
    return cjson.encode({ status = status, data = data })
  end
  local function save()
    redis.call('SET', key, cjson.encode(record), 'KEEPTTL')
  end
  local function cooldown()
    return { retryAfter = math.max(0, record.resendAt - input.now) }
  end
  local function claim()
    record.claim = input.claim
    record.claimUntil = input.now + 15
  end
  local function release()
    record.claim = nil
    record.claimUntil = nil
  end
  local function claimed()
    return record.claimUntil and record.claimUntil > input.now
  end
  if action == 'verify' then
    local attempts = redis.call('INCR', KEYS[4])
    if attempts == 1 then redis.call('EXPIRE', KEYS[4], input.ttl) end
    if attempts > 50 then return result('verification_limited') end
  end
  if action == 'cancel' then
    if not record then return result('cancelled') end
    if record.state == 'verified' or record.state == 'sent' then return result('verified') end
    if claimed() then return result('busy') end
    record = { state = 'cancelled' }
    save()
    return result('cancelled')
  end
  if action ~= 'start' and (not record or record.state == 'cancelled') then
    return result('expired')
  end
  if action == 'start' and record then
    if record.state ~= 'pending' or record.name ~= input.name or
        record.email ~= input.email or record.message ~= input.message then
      return result('closed')
    end
    if record.queued then return result('queued', cooldown()) end
  end
  if action == 'resend_target' then
    if record.state ~= 'pending' then return result('verified') end
    return result('resend_target', record.email)
  end
  if action == 'start' or action == 'resend' then
    if record then
      if record.state ~= 'pending' then return result('verified') end
      if input.attemptId == record.attemptId and record.queued then return result('queued', cooldown()) end
      if claimed() then return result('busy') end
      if input.now < record.resendAt then return result('limited', cooldown()) end
      if redis.call('TTL', key) < input.cooldown then return result('expired') end
    end
    local retryAfter = 0
    if tonumber(redis.call('GET', ipKey) or '0') >= 10 then
      retryAfter = 1 + redis.call('TTL', ipKey)
    end
    if tonumber(redis.call('GET', emailKey) or '0') >= 3 then
      retryAfter = math.max(retryAfter, 1 + redis.call('TTL', emailKey))
    end
    if retryAfter > 0 then return result('limited', { retryAfter = retryAfter }) end
    if redis.call('INCR', ipKey) == 1 then redis.call('EXPIRE', ipKey, input.ttl) end
    if redis.call('INCR', emailKey) == 1 then redis.call('EXPIRE', emailKey, input.ttl) end
    record = record or {
      state = 'pending', name = input.name, email = input.email,
      message = input.message, forwardId = input.forwardId, guesses = 0
    }
    claim()
    record.attemptId = input.attemptId
    record.resendAt = input.now + input.cooldown
    record.queued = false
    if raw then save() else redis.call('SET', key, cjson.encode(record), 'EX', input.ttl) end
    return result('send_code', { email = record.email })
  end
  if action == 'code_result' then
    if record.claim ~= input.claim then return result('busy') end
    release()
    if input.accepted then
      record.queued = true
      record.guesses = 0
    end
    save()
    -- A code that has just been sent gets its full lifetime, including after a resend.
    if input.accepted then redis.call('EXPIRE', key, input.ttl) end
    return result(input.accepted and 'queued' or 'code_delivery', cooldown())
  end
  if action == 'sent' then
    if record.state == 'verified' then
      record = { state = 'sent', codeHash = record.codeHash }
      save()
    end
    return result('sent')
  end
  if action == 'verify' and record.state == 'pending' then
    if claimed() then return result('busy') end
    if record.guesses >= 5 then return result('locked') end
    claim()
    save()
    return result('verify_code', { email = record.email })
  end
  if action == 'verify_result' then
    if record.claim ~= input.claim then return result('busy') end
    release()
    if input.outcome ~= 'verified' then
      if input.outcome == 'invalid_code' then record.guesses = record.guesses + 1 end
      save()
      return result(record.guesses >= 5 and 'locked' or input.outcome)
    end
    record.state = 'verified'
    record.codeHash = input.codeHash
    save()
    -- Leave time to retry if the message cannot be forwarded straight away.
    redis.call('EXPIRE', key, input.ttl)
  end
  -- Only the server checks the fixed-size digest. Never return it to the browser.
  if record.state == 'sent' then return result('sent', { codeHash = record.codeHash }) end
  return result('deliver', {
    codeHash = record.codeHash, name = record.name, email = record.email, message = record.message, forwardId = record.forwardId
  })
`;

const messages = {
  method: 'Use the project inquiry form to send your message.',
  origin: 'Reopen the form on this site and try again.',
  content_type: 'Refresh the form and try again.',
  too_large: 'Please shorten your message and try again.',
  invalid_request: 'Please refresh the form and try again.',
  invalid_name: 'Enter your name on one line, up to 120 characters.',
  invalid_email: 'Enter a valid email address, such as name@example.com.',
  invalid_message: 'Enter a plain text message up to 3,000 characters.',
  invalid_code: 'That code didn’t match. Check your email and try again.',
  locked: 'Too many incorrect codes. Request a new code to continue.',
  limited: 'Too many code requests. Please wait before requesting another.',
  verification_limited: 'Too many verification attempts. Please try again later.',
  unavailable:
    'The inquiry service is unavailable. Try again shortly, or email me at yonibereket0@gmail.com.',
  expired: 'This code has expired. Request a new one.',
  closed: 'This inquiry is closed. Start a new inquiry.',
  busy: 'Your last request is still processing. Try again in a moment.',
  verified: 'Your email is already verified. Choose Verify and send to retry.',
  delivery_retry: 'Your address is verified. Choose Verify and send to retry delivery.',
  code_delivery:
    'I couldn’t confirm the email was sent. Request another code shortly, or email me at yonibereket0@gmail.com.',
};
function json(status, data, headers = {}) {
  if (!data.ok) data.message = messages[data.code] || messages.unavailable;
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

function error(status, code) {
  return json(status, { ok: false, code });
}

function digest(secret, ...parts) {
  return createHmac('sha256', secret).update(parts.join(':')).digest('hex');
}

async function authRequest(url, key, action, data) {
  return fetch(new URL('/auth/v1/' + action, url), {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(8000),
    redirect: 'error',
  });
}

async function redis(url, token, command) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(3000),
  });
  const data = await response.json();
  if (!response.ok || data.error || typeof data.result !== 'string') throw new Error('Redis unavailable');
  return JSON.parse(data.result);
}

async function sendMail(key, sender, id, mail) {
  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: 'Yonatan Site', email: sender },
        headers: { idempotencyKey: id },
        ...mail,
      }),
      signal: AbortSignal.timeout(8000),
    });
    const result = await response.json().catch(() => null);
    if (response.status === 201 && typeof result?.messageId === 'string') return true;
    if (response.status === 400 && result?.code === 'duplicate_parameter') return true;
    console.warn('Brevo inquiry email rejected', response.status);
  } catch {
    console.warn('Brevo inquiry email could not be confirmed');
  }
  return false;
}

export default {
  async fetch(request) {
    if (request.method !== 'POST') {
      return json(405, { ok: false, code: 'method' }, { Allow: 'POST' });
    }
    if (request.headers.get('origin') !== new URL(request.url).origin) return error(403, 'origin');
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
      return error(415, 'content_type');
    }

    const maxBytes = 24 * 1024;
    if (Number(request.headers.get('content-length')) > maxBytes) return error(413, 'too_large');
    let body;
    try {
      let length = 0;
      const chunks = [];
      for await (const chunk of request.body) {
        length += chunk.byteLength;
        if (length > maxBytes) return error(413, 'too_large');
        chunks.push(chunk);
      }
      body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
    } catch {
      return error(400, 'invalid_request');
    }
    const id = request.headers.get('x-inquiry-id') ?? '';
    const action = body?.action;
    if (!uuidPattern.test(id) || !['start', 'resend', 'verify', 'cancel'].includes(action)) {
      return error(400, 'invalid_request');
    }

    if (
      Object.keys(body).some((k) => k !== 'action' && !fields[action].includes(k)) ||
      (body._gotcha !== undefined && body._gotcha !== '')
    )
      return error(400, 'invalid_request');
    const name = clean(body.name, 120);
    const email = clean(body.email, 254);
    const message = clean(body.message, 3000, true);
    if (action === 'start') {
      if (!name) return error(400, 'invalid_name');
      if (!validEmail(email)) return error(400, 'invalid_email');
      if (!message) return error(400, 'invalid_message');
    }
    if (action === 'resend' && (typeof body.attemptId !== 'string' || !uuidPattern.test(body.attemptId))) {
      return error(400, 'invalid_request');
    }
    if (action === 'verify' && (typeof body.code !== 'string' || !/^[0-9]{8}$/.test(body.code))) {
      return error(400, 'invalid_code');
    }

    const {
      BREVO_API_KEY: key,
      INQUIRY_FROM_EMAIL: sender,
      INQUIRY_TO_EMAIL: recipient,
      UPSTASH_REDIS_REST_URL: upstashUrl,
      UPSTASH_REDIS_REST_TOKEN: upstashToken,
      KV_REST_API_URL: marketplaceUrl,
      KV_REST_API_TOKEN: marketplaceToken,
      INQUIRY_OTP_SECRET: secret,
      SUPABASE_URL: authUrl,
      SUPABASE_PUBLISHABLE_KEY: authKey,
    } = process.env;
    const [redisUrl, redisToken] =
      upstashUrl && upstashToken ? [upstashUrl, upstashToken] : [marketplaceUrl, marketplaceToken];
    if (
      !key ||
      !emailPattern.test(sender ?? '') ||
      !emailPattern.test(recipient ?? '') ||
      !redisUrl ||
      !redisToken ||
      !secret ||
      secret.length < 32 ||
      !authUrl ||
      !authKey
    ) {
      return error(503, 'unavailable');
    }

    const prefix = 'inquiry:supabase:' + (process.env.VERCEL_ENV || 'development') + ':';
    const stateKey = prefix + 'otp:' + id;
    const forwardedIp = request.headers.get('x-vercel-forwarded-for')?.trim();
    const ip = isIP(forwardedIp ?? '') ? forwardedIp : 'unknown';
    const ipKey = prefix + 'ip:' + digest(secret, 'ip', ip);
    const run = (operation, input = {}, address = '') =>
      redis(redisUrl, redisToken, [
        'EVAL',
        transition,
        4,
        stateKey,
        ipKey,
        prefix + 'email:' + digest(secret, 'email', address.toLowerCase()),
        ipKey + ':verify',
        operation,
        JSON.stringify({ now: Math.floor(Date.now() / 1000), ...input }),
      ]);

    try {
      let outcome;
      const claim = randomUUID();
      if (action === 'start' || action === 'resend') {
        let address = email;
        if (action === 'resend') {
          const record = await run('resend_target');
          if (record.status !== 'resend_target')
            return error(record.status === 'expired' ? 410 : 409, record.status);
          address = record.data;
        }
        outcome = await run(
          action,
          {
            name,
            email,
            message,
            attemptId: action === 'start' ? id : body.attemptId,
            claim,
            forwardId: randomUUID(),
            ttl,
            cooldown: resendDelay,
          },
          address
        );
        if (outcome.status === 'send_code') {
          const response = await authRequest(authUrl, authKey, 'otp', {
            email: outcome.data.email,
            create_user: true,
          }).catch(() => null);
          if (!response?.ok)
            console.warn('Supabase inquiry OTP send could not be confirmed', response?.status);
          outcome = await run('code_result', { claim, accepted: response?.ok === true, ttl });
        }
      } else if (action === 'verify') {
        const codeHash = digest(secret, 'verify', id, body.code);
        outcome = await run('verify', { claim, ttl });
        if (outcome.status === 'verify_code') {
          const address = outcome.data.email;
          const response = await authRequest(authUrl, authKey, 'verify', {
            email: address,
            token: body.code,
            type: 'email',
          }).catch(() => null);
          const auth = await response?.json().catch(() => null);
          let result = 'unavailable';
          if (
            response?.ok &&
            auth?.user?.email_confirmed_at &&
            auth.user.email?.toLowerCase() === address.toLowerCase()
          ) {
            result = 'verified';
          } else if (auth?.error_code === 'otp_expired' || auth?.code === 'otp_expired') {
            result = 'invalid_code';
          } else if (response?.status === 429) {
            result = 'verification_limited';
          }
          outcome = await run('verify_result', { claim, outcome: result, codeHash, ttl });
        }
        if (outcome.status === 'deliver' || outcome.status === 'sent') {
          const stored = Buffer.from(outcome.data?.codeHash ?? '', 'hex');
          if (stored.length !== 32 || !timingSafeEqual(stored, Buffer.from(codeHash, 'hex')))
            return error(400, 'invalid_code');
        }
      } else {
        outcome = await run('cancel');
      }

      const { status, data } = outcome;
      switch (status) {
        case 'queued':
          return json(200, { ok: true, retryAfter: data.retryAfter });
        case 'code_delivery':
          return json(502, { ok: false, code: status, retryAfter: data.retryAfter });
        case 'deliver': {
          if (
            action !== 'verify' ||
            !validEmail(data.email) ||
            clean(data.name, 120) !== data.name ||
            clean(data.message, 3000, true) !== data.message
          )
            return error(503, 'unavailable');
          const accepted = await sendMail(key, sender, data.forwardId, {
            to: [{ email: recipient }],
            replyTo: { email: data.email },
            subject: 'New verified project inquiry | Yonatan',
            textContent: 'Name: ' + data.name + '\nEmail: ' + data.email + '\n\n' + data.message,
          });
          if (!accepted) return error(502, 'delivery_retry');
          // The message has gone out. A storage failure now must not tell the visitor it failed.
          await run('sent').catch(() => console.warn('Inquiry sent, but its state could not be saved'));
          return json(200, { ok: true });
        }
        case 'sent':
        case 'cancelled':
          return json(200, { ok: true });
        case 'limited':
          return json(
            429,
            { ok: false, code: status, retryAfter: data.retryAfter },
            { 'Retry-After': String(data.retryAfter) }
          );
        case 'expired':
          return error(410, status);
        case 'unavailable':
          return error(503, status);
        case 'locked':
        case 'verification_limited':
          return error(429, status);
        case 'verified':
        case 'closed':
        case 'busy':
          return error(409, status);
        default:
          return error(400, status);
      }
    } catch {
      console.warn('Inquiry service operation could not be confirmed', action);
      return error(503, 'unavailable');
    }
  },
};
