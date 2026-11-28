# Yonatan local site

This folder contains the complete static site and its local preview server.

## Open it on Windows

Double-click `start-local.cmd`, or run:

```powershell
node .\server.js
```

Then open <http://127.0.0.1:4173/> in Chrome.

## Project organization

- `PRODUCT.md` — product brief and boundaries
- `DESIGN.md` — visual and interaction direction
- `PRODUCT_ORGANIZATION.md` — Streamlane-style product map adapted to this site
- `dist/` — browser-ready HTML, CSS, JavaScript, and assets
- `server.js` — dependency-free local preview server
- `.openai/hosting.json` — hosted deployment metadata

## Inquiry delivery on Vercel

Both forms post to `dist/api/inquiry.mjs`. The plain Node preview server serves the site UI. Use a Vercel preview deployment to test real email delivery.

Set these project environment variables for Preview and Production:

- `BREVO_API_KEY` — a dedicated Brevo key with permission to send transactional emails.
- `INQUIRY_FROM_EMAIL` — a sender address verified in Brevo.
- `INQUIRY_TO_EMAIL` — the inbox that should receive project inquiries.

Set a [Vercel Firewall rate limit](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) for `POST /api/inquiry` of five requests per IP per minute with a `429` response. Send a preview inquiry from an address you control and check that the email arrives and Reply addresses the test sender. Repeat after production deployment.
