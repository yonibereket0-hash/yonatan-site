// Six daily Vercel jobs share this handler (see vercel.json).

async function touchRedis(url, token) {
  const key = 'inquiry:keepalive:' + (process.env.VERCEL_ENV || 'development');
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(['SET', key, String(Date.now()), 'EX', String(7 * 24 * 60 * 60)]),
    signal: AbortSignal.timeout(5000),
  });
  const data = await response.json().catch(() => null);
  const ok = response.ok && data?.result === 'OK';
  if (!ok) console.warn('Upstash keep-alive returned status', response.status);
  return ok;
}

async function touchSupabase(url, key) {
  // Calls public.keepalive(), a one-line SQL function (supabase/keepalive.sql),
  // so the request runs a real database query.
  const response = await fetch(new URL('/rest/v1/rpc/keepalive', url), {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(8000),
    redirect: 'error',
  });
  // The function returns a timestamp. Anything else means the query did not run as expected.
  const data = await response.json().catch(() => null);
  const ok = response.ok && typeof data === 'string' && !Number.isNaN(Date.parse(data));
  if (!ok) console.warn('Supabase keep-alive returned status', response.status);
  return ok;
}

async function runSupabaseChecks(url, key) {
  let ok = true;
  for (let i = 0; i < 3; i++) {
    const success = await touchSupabase(url, key).catch(() => false);
    if (!success) ok = false;
  }
  return ok;
}

export default {
  async fetch(request) {
    const cronSecret = process.env.CRON_SECRET;
    if (cronSecret && request.headers.get('authorization') !== 'Bearer ' + cronSecret) {
      return Response.json({ ok: false }, { status: 401 });
    }

    const {
      UPSTASH_REDIS_REST_URL: upstashUrl,
      UPSTASH_REDIS_REST_TOKEN: upstashToken,
      KV_REST_API_URL: marketplaceUrl,
      KV_REST_API_TOKEN: marketplaceToken,
      SUPABASE_URL: authUrl,
      SUPABASE_PUBLISHABLE_KEY: authKey,
    } = process.env;
    const [redisUrl, redisToken] =
      upstashUrl && upstashToken ? [upstashUrl, upstashToken] : [marketplaceUrl, marketplaceToken];

    const [redis, supabase] = await Promise.all([
      redisUrl && redisToken ? touchRedis(redisUrl, redisToken).catch(() => false) : false,
      authUrl && authKey ? runSupabaseChecks(authUrl, authKey) : false,
    ]);
    if (!redis) console.warn('Keep-alive could not reach Upstash Redis');
    if (!supabase) console.warn('Keep-alive could not reach Supabase');

    const ok = redis && supabase;
    return Response.json({ ok, redis, supabase }, { status: ok ? 200 : 502 });
  },
};
