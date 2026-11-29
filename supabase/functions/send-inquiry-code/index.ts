import { Webhook } from "npm:standardwebhooks@1.0.0";

const emailPattern = /^[^\s@<>,;"\\]+@[^\s@<>,;"\\]+\.[^\s@<>,;"\\]+$/;
const brevoEndpoint = "https://api.brevo.com/v3/smtp/email";
const otpActions = new Set(["signup", "magiclink"]);

type EmailEvent = {
  user?: { email?: string };
  email_data?: { email_action_type?: string; token?: string };
};

function error(status: number, message: string) {
  return Response.json({ error: { http_code: status, message } }, { status });
}

async function mailId(webhookId: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(webhookId));
  const bytes = new Uint8Array(hash, 0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return error(405, "Method not allowed");

  const secret = Deno.env.get("SEND_EMAIL_HOOK_SECRET");
  const brevoKey = Deno.env.get("BREVO_API_KEY");
  const sender = Deno.env.get("INQUIRY_FROM_EMAIL");
  if (!secret?.startsWith("v1,whsec_") || !brevoKey || !sender || !emailPattern.test(sender)) {
    return error(503, "Email service unavailable");
  }

  const maxBody = 32 * 1024;
  if (Number(request.headers.get("content-length")) > maxBody) {
    return error(413, "Request too large");
  }
  const body = await request.text().catch(() => "");
  if (new TextEncoder().encode(body).byteLength > maxBody) return error(413, "Request too large");

  let event: EmailEvent;
  try {
    const verifier = new Webhook(secret.slice("v1,whsec_".length));
    event = verifier.verify(body, Object.fromEntries(request.headers)) as EmailEvent;
  } catch {
    return error(401, "Invalid webhook signature");
  }

  const email = event?.user?.email;
  const action = event?.email_data?.email_action_type;
  const code = event?.email_data?.token;
  const webhookId = request.headers.get("webhook-id");
  if (typeof email !== "string" || email.length > 254 || !emailPattern.test(email) ||
    typeof action !== "string" || !otpActions.has(action) ||
    typeof code !== "string" || !/^[0-9]{8}$/.test(code) || !webhookId) {
    return error(400, "Unsupported email event");
  }

  try {
    const response = await fetch(brevoEndpoint, {
      method: "POST",
      headers: { "api-key": brevoKey, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "Yonatan", email: sender },
        to: [{ email }],
        subject: "Your project inquiry verification code",
        textContent: "Your Yonatan verification code is " + code + ". Enter it on the inquiry form to send your message. " +
          "If you didn't request this code, you can ignore this email.",
        headers: { idempotencyKey: await mailId(webhookId) },
      }),
      signal: AbortSignal.timeout(3500),
      redirect: "error",
    });
    if (response.status === 201) return Response.json({});
    const result = await response.json().catch(() => null);
    if (response.status === 400 && result?.code === "duplicate_parameter") return Response.json({});
    console.warn("Brevo rejected the Auth email", response.status);
  } catch {
    console.warn("Brevo did not confirm the Auth email");
  }
  return error(502, "Verification email could not be sent");
});
