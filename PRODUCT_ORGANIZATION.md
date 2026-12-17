# Yonatan site project map

Use this checkout (`github-yonatan-site`) as the working directory. It tracks the [Yonatan site on GitHub](https://github.com/yonibereket0-hash/yonatan-site). Its parent folder is a local container. The Streamlane showcase uses assets in this repository. Streamlane's application code lives in its [own repository](https://github.com/yonibereket0-hash/streamline).

Start with the [README](README.md) for local preview and deployment setup, [PRODUCT.md](PRODUCT.md) for product decisions, and [DESIGN.md](DESIGN.md) for visual and interaction direction.

## Find code by area

| Area | Source |
| --- | --- |
| Homepage, Streamlane showcase, inquiry form, and confirmation markup | [dist/index.html](dist/index.html) |
| Styles, responsive layout, and motion | [dist/styles.css](dist/styles.css) |
| Detail-page content, routing, browser interactions, and inquiry form state | [dist/script.js](dist/script.js) |
| Showcase image and other static assets | [dist/assets/](dist/assets/) |
| Inquiry verification and forwarding on Vercel | [dist/api/inquiry.mjs](dist/api/inquiry.mjs) |
| Daily keep-alive for the free Upstash and Supabase services | [dist/api/keepalive.mjs](dist/api/keepalive.mjs) and [supabase/keepalive.sql](supabase/keepalive.sql) |
| Optional Supabase hook for sending verification emails through Brevo | [supabase/functions/send-inquiry-code/index.ts](supabase/functions/send-inquiry-code/index.ts) |
| Vercel route rewrites | [dist/vercel.json](dist/vercel.json) |
| Local preview | [server.js](server.js) and [start-local.cmd](start-local.cmd) |
| OpenAI hosting metadata | [.openai/hosting.json](.openai/hosting.json) |

The files in `dist/` are hand-edited source and are served directly. There is no build step.

## Public routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage, featured work, and service overview |
| `/work` | Featured work and the Streamlane showcase |
| `/product-scoping`, `/product-development` | Service details |
| `/process`, `/about` | Working process and background |
| `/start-a-project` | Project inquiry |
| `/inquiry-sent` | Inquiry confirmation |

When adding a page that uses the shared HTML shell, update the browser route handling and the Vercel rewrites together. Check direct navigation and reload in a Vercel Preview because the local server falls back to the HTML shell for extensionless paths.
