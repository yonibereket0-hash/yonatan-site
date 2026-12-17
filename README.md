# Yonatan local site

This folder contains the complete static site and its local preview server.

## Open it on Windows

Double-click `start-local.cmd`, or run:

```powershell
node .\server.js
```

Then open <http://127.0.0.1:4173/> in Chrome.

## Project organization

Open the `github-yonatan-site` checkout as your working folder. The [project map](PRODUCT_ORGANIZATION.md) identifies the source files, public routes, and hosting configuration. Edit `dist/` directly.


## Inquiry delivery on Vercel

The inquiry form posts to `dist/api/inquiry.mjs`. Supabase Auth sends and verifies the visitor's eight-digit code. Brevo forwards the inquiry after verification. The plain Node preview server serves the UI. Use a Vercel Preview deployment to test real email delivery.

Set these project environment variables for Preview and Production:

- `BREVO_API_KEY` — a dedicated Brevo key with permission to send transactional emails.
- `INQUIRY_FROM_EMAIL` — a sender address verified in Brevo.
- `INQUIRY_TO_EMAIL` — the private inbox that should receive verified inquiries.
- `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` — the separate Yonatan Supabase project's URL and publishable API key. Only the Vercel function calls Supabase Auth.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` — the Upstash Redis endpoint and read/write token for pending inquiries and rate limits. The Vercel Marketplace names `KV_REST_API_URL` and `KV_REST_API_TOKEN` also work. Link the database to the test environment before Preview validation.
- `INQUIRY_OTP_SECRET` — a different random secret for each environment. The function uses it to hash rate-limit keys and identify retried delivery requests after verification. Generate one with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`.

Inquiries expire 20 minutes after the initial request. The API permits five guesses per code, requires 60 seconds between resends, and allows up to three code sends per address or ten per IP in a 20-minute window.

On Preview, submit an inquiry from an inbox you control. Confirm the verification email arrives and that the destination inbox receives nothing until you enter the code. Verify that it receives one inquiry and that Reply addresses the visitor's inbox. Repeat after production deployment.

## Keeping the free databases active

Free Upstash Redis databases are archived, and free Supabase projects are paused, after a period without activity. If either stops, the inquiry form stops working. `dist/api/keepalive.mjs` runs once a day as a Vercel cron job (see `crons` in `dist/vercel.json`). It writes one small key to Redis and calls a one-line SQL function in Supabase.

Run [supabase/keepalive.sql](supabase/keepalive.sql) once in the Yonatan Supabase project's SQL Editor to create that function. Optionally set `CRON_SECRET` in Vercel so only Vercel's scheduler can call the endpoint. Check the job under **Settings → Cron Jobs** in the Vercel project; it responds 200 when both services answered.

## Supabase Auth setup

1. Create a separate Yonatan project and enable email confirmation. Set the email OTP length to eight digits, expiry to 20 minutes, and minimum resend interval to 60 seconds. [Supabase Auth setup](https://supabase.com/docs/guides/auth/auth-email-passwordless)
2. Configure the verified Brevo sender and SMTP credentials in Supabase Auth. Supabase's built-in mail service only delivers to authorized team addresses. [Supabase custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)
3. Use the template below for both **Confirm sign up** and **Magic link or OTP**. Verify both new and returning visitor flows in Preview. Supabase creates Auth user records for new email addresses. The site does not expose sign-in or issue browser sessions.

**Template subject** — Your project inquiry verification code

```html
<h2>Verify your email</h2>
<p>Enter this code on the Yonatan inquiry form to send your message.</p>
<p><strong>{{ .Token }}</strong></p>
<p>If you didn't request this code, you can ignore this email.</p>
```

If Brevo SMTP rejects the relay credentials, the `send-inquiry-code` Supabase Edge Function can send the code using Brevo's transactional API. Deploy that function to the dedicated Yonatan Supabase project and set `SEND_EMAIL_HOOK_SECRET`, `BREVO_API_KEY`, and `INQUIRY_FROM_EMAIL` in the project's Edge Function secrets. Point **Authentication → Auth Hooks → Send Email** to that function. Supabase authenticates this hook with its webhook signature, so the function uses signature verification in place of the Edge gateway's JWT check. Test the Preview inquiry after switching delivery. [Supabase Send Email Hook](https://supabase.com/docs/guides/auth/auth-hooks/send-email-hook)

## 3D sculpture bundle

The homepage loads `dist/loop.min.js`, a minified bundle of `dist/loop.js` and the parts of three.js it uses (about 530 KB instead of 2.1 MB). After editing `dist/loop.js`, rebuild it from the `dist` folder:

```
npx esbuild loop.js --bundle --minify --format=esm --target=es2020 --outfile=loop.min.js
```

Then raise the `?v=` number on the `loop.min.js` import in `dist/studio.js`.
