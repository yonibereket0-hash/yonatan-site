const brevoUrl = 'https://api.brevo.com/v3/smtp/email';
const emailPattern = /^[^\s@<>,;"\\]+@[^\s@<>,;"\\]+\.[^\s@<>,;"\\]+$/;
const requestIdPattern = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

function json(status, data, headers = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

export default {
  async fetch(request) {
    if (request.method !== 'POST') {
      return json(405, { ok: false }, { Allow: 'POST' });
    }
    if (request.headers.get('origin') !== new URL(request.url).origin) {
      return json(403, { ok: false });
    }
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
      return json(415, { ok: false });
    }

    const maxBytes = 24 * 1024;
    if (Number(request.headers.get('content-length')) > maxBytes) {
      return json(413, { ok: false });
    }
    const raw = await request.text().catch(() => '');
    if (Buffer.byteLength(raw) > maxBytes) return json(413, { ok: false });
    const body = await new Response(raw).json().catch(() => null);
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    const requestId = request.headers.get('x-inquiry-id') ?? '';
    if (!name || name.length > 120 || email.length > 254 || !emailPattern.test(email) ||
        !message || message.length > 3000 || body?._gotcha || !requestIdPattern.test(requestId)) {
      return json(400, { ok: false });
    }

    const { BREVO_API_KEY: key, INQUIRY_FROM_EMAIL: sender, INQUIRY_TO_EMAIL: recipient } = process.env;
    if (!key || !emailPattern.test(sender ?? '') || !emailPattern.test(recipient ?? '')) {
      return json(503, { ok: false });
    }

    try {
      const delivery = await fetch(brevoUrl, {
        method: 'POST',
        headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          sender: { name: 'Yonatan Site', email: sender },
          to: [{ email: recipient }],
          replyTo: { email },
          subject: 'New project inquiry | Yonatan',
          textContent: `Name: ${name}\nEmail: ${email}\n\n${message}`,
          headers: { IdempotencyKey: requestId }
        }),
        signal: AbortSignal.timeout(8000)
      });
      const result = await delivery.json().catch(() => null);
      if ((delivery.status === 201 && typeof result?.messageId === 'string') ||
          (delivery.status === 400 && result?.code === 'duplicate_parameter')) {
        return json(200, { ok: true });
      }
      console.warn('Brevo inquiry delivery rejected', delivery.status);
    } catch {
      console.warn('Brevo inquiry delivery could not be confirmed');
    }
    return json(502, { ok: false });
  }
};
