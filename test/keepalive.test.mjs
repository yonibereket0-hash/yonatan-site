import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import handler from '../dist/api/keepalive.mjs';

test('each Vercel configuration schedules six daily keep-alive jobs', () => {
  for (const file of ['vercel.json', 'dist/vercel.json']) {
    const { crons } = JSON.parse(readFileSync(file, 'utf8'));
    assert.deepEqual(
      crons.filter((job) => job.path === '/api/keepalive').map((job) => job.schedule),
      [2, 6, 10, 14, 18, 22].map((hour) => '0 ' + hour + ' * * *')
    );
  }
});

test('keep-alive authenticates before one Redis write and three sequential RPCs', async (t) => {
  const original = process.env;
  process.env = {
    ...original,
    CRON_SECRET: 'test',
    UPSTASH_REDIS_REST_URL: 'https://redis.test',
    UPSTASH_REDIS_REST_TOKEN: 'test',
    SUPABASE_URL: 'https://db.test',
    SUPABASE_PUBLISHABLE_KEY: 'test',
  };
  t.after(() => (process.env = original));
  const url = 'https://site.test/api/keepalive';
  const request = new Request(url, { headers: { authorization: 'Bearer test' } });
  const events = [];
  let failure;
  let calls;
  let writes;
  t.mock.method(globalThis, 'fetch', async (target, options) => {
    if (target === 'https://redis.test') {
      writes++;
      assert.equal(JSON.parse(options.body)[0], 'SET');
      return Response.json({ result: 'OK' });
    }
    assert.equal(String(target), 'https://db.test/rest/v1/rpc/keepalive');
    const n = ++calls;
    events.push('start' + n);
    await Promise.resolve();
    events.push('end' + n);
    if (failure === n && n === 2) throw new Error('network failure');
    if (failure === 4 && n === 1) return Response.json({ message: 'unexpected' });
    return Response.json('2026-12-23T00:00:00+00:00', { status: failure === n ? 500 : 200 });
  });
  assert.equal((await handler.fetch(new Request(url))).status, 401);
  assert.equal(globalThis.fetch.mock.callCount(), 0);
  for (failure of [0, 1, 2, 3, 4]) {
    calls = writes = events.length = 0;
    const response = await handler.fetch(request);
    assert.equal(writes, 1);
    assert.deepEqual(events, ['start1', 'end1', 'start2', 'end2', 'start3', 'end3']);
    assert.equal(response.status, failure ? 502 : 200);
    assert.deepEqual(await response.json(), { ok: !failure, redis: true, supabase: !failure });
  }
});
