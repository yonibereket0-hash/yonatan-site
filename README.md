# Yonatan site

The portfolio is a static site with two Vercel functions. Node generates complete HTML for each route so sharing, navigation and direct contact links work without client-side JavaScript.

## Local setup

Use Node 24, npm and Google Chrome. From the repository root, run

```sh
npm ci
npm start
```

Visit [the local homepage](http://127.0.0.1:4173/). On Windows, `start-local.cmd` also runs the preview. Restart after editing source files. The server builds the site on startup and serves only `dist/public/`. It applies the configured response headers and returns a local 503 for inquiry submissions. No credentials are needed for preview or tests.

| Command                  | Purpose                                                                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run bundle`         | Regenerate the checked-in `dist/loop.js` from `src/loop.js` and Three.js after changing the renderer or dependency. Commit both the source and bundle. |
| `npm run build`          | Generate HTML, metadata and sitemap and copy the public assets. The static build uses only Node built-ins.                                             |
| `npm run check`          | Build, run ESLint, run mocked API tests, validate HTML and check links. The link check contacts the public beta.                                       |
| `npm run smoke`          | Start a temporary server and run Chrome with axe at 375, 430, 768 and 1440 px. The inquiry flow uses simulated responses.                              |
| `npx prettier --check .` | Check source formatting.                                                                                                                               |

CI runs on pull requests. Local development uses the same checks as the workflow in [site.yml](.github/workflows/site.yml). See the [project map](PRODUCT_ORGANIZATION.md) for source locations.

## Vercel projects

Use the Other framework preset and leave build/output overrides clear so Vercel uses the appropriate `vercel.json`. Both projects can deploy the same commit.

| Root Directory  | Build command         | Output Directory | Functions                             |
| --------------- | --------------------- | ---------------- | ------------------------------------- |
| Repository root | `node dist/build.mjs` | `dist/public`    | `api/` re-exports the shared handlers |
| `dist`          | `node build.mjs`      | `public`         | `dist/api/`                           |

The generated output is ignored by Git. The bundled 3D module is checked in because the `dist` project does not need access to the parent directory. Both configurations rewrite known paths to the corresponding HTML file. Unmatched paths use `404.html`. The public canonical origin is `https://yonatan-site.vercel.app` on both projects. Preview a branch and check direct refreshes on `/work`, `/about` and `/start-a-project` on each host before promoting. The production branch is `main`.

The homepage preloads local fonts and the responsive still. Only a visible sculpture can start the renderer, after paint. Reduced motion or a reported device memory of 2 GB or less keeps the still. Rendering runs in a worker where OffscreenCanvas is available. A failed load or context loss restores the still. The shared stylesheets stay external and cacheable under a self-only CSP.

### Work projects

Edit [dist/projects.mjs](dist/projects.mjs). Copy the commented example into the `projects` array and provide a unique slug, project name, status, description, problem, context, build and mobile notes, stack, preview caption, feature label, four screenshot tuples and the live URL. Each tuple contains an asset stem, intrinsic width, height and alt text. Add matching `.webp` and `.jpg` files to `dist/assets/`. Use trusted, HTML-safe editorial text. The first entry is featured on the homepage. All entries appear on Work. Rebuild and check all four preview buttons before committing.

### Analytics

Vercel Web Analytics is off by default. To opt in, enable Web Analytics in the Vercel dashboard, set `analytics` to `true` in [dist/build.mjs](dist/build.mjs) and redeploy. Only the same-origin `/_vercel/insights/script.js` is included. The site sets no tracking cookies and sends no inquiry data to analytics.

## Inquiry delivery on Vercel

The inquiry form posts to `dist/api/inquiry.mjs`. Supabase Auth sends and verifies the visitor's eight-digit code. Brevo forwards the inquiry after verification. The plain Node preview server serves the UI. Use a Vercel Preview deployment to test real email delivery.

Set these variables for Preview and Production in each Vercel project. Keep secrets out of the static files. Vercel supplies `VERCEL_ENV` for namespacing, with `development` as the local fallback. The optional `CRON_SECRET` protects the scheduler endpoint.

- `BREVO_API_KEY` — a dedicated Brevo key with permission to send transactional emails.
- `INQUIRY_FROM_EMAIL` — a sender address verified in Brevo.
- `INQUIRY_TO_EMAIL` — the private inbox that should receive verified inquiries.
- `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` — the separate Yonatan Supabase project's URL and publishable API key. Only the Vercel function calls Supabase Auth.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` — the Upstash Redis endpoint and read/write token for pending inquiries and rate limits. The Vercel Marketplace names `KV_REST_API_URL` and `KV_REST_API_TOKEN` also work. Link the database to the test environment before Preview validation.
- `INQUIRY_OTP_SECRET` — a different random secret for each environment. The function uses it to hash rate-limit keys and identify retried delivery requests after verification. Generate one with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`.

Inquiries expire 20 minutes after the last code was sent or the address was verified. The API permits five guesses per code, requires 60 seconds between resends, and allows up to three code sends per address or ten per IP in a 20-minute window. A separate IP limit allows 50 verification attempts over 20 minutes. The handler uses the Vercel forwarding header and a shared fallback bucket when no valid address is available. Supabase verifies the original code. Delivery retries compare a fixed-size HMAC with `timingSafeEqual`. The message stays plain text, including code samples.

On Preview, submit an inquiry from an inbox you control. Confirm the verification email arrives and that the destination inbox receives nothing until you enter the code. Verify that it receives one inquiry and that Reply addresses the visitor's inbox. Repeat after production deployment.

## Keeping the free databases active

The inquiry form depends on Upstash Redis and Supabase. Both Vercel configurations schedule six separate daily jobs for `/api/keepalive` at 02:00, 06:00, 10:00, 14:00, 18:00 and 22:00 UTC. On [Vercel Hobby](https://vercel.com/docs/cron-jobs/usage-and-pricing), each job runs once within its scheduled hour.

Each run writes one Redis key and calls the Supabase `keepalive` RPC three times in sequence, even if an earlier call fails. That schedules 18 RPC calls per production project per day. The endpoint returns 200 only if the write and all three calls succeed. A failed write or RPC returns 502. Activity warnings may still occur.

Run [supabase/keepalive.sql](supabase/keepalive.sql) once in the Yonatan Supabase project's SQL Editor to create that function. Set the optional `CRON_SECRET` in Vercel to require a matching bearer token. Check the six jobs under **Settings → Cron Jobs** in each Vercel project.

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
