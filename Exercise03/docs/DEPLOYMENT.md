# Deployment Preparation

## Recommended architecture

The root Vercel project serves the Vite SPA from `Exercise00/web/dist` and routes `/api/*` to the Express 5 serverless adapter at root `api/index.ts`, which imports the API implemented in `Exercise01/api`. The Express app uses MongoDB Atlas for persistent metadata and Cloudinary for signed direct uploads. MCP stdio, the QA agent, and browser automation remain local developer tools; they are not long-running Vercel web servers.

## Vercel project settings

- Root directory: repository root (required for npm workspaces and the root `vercel.json`).
- Framework preset: Vite.
- Install command: `npm ci`.
- Build command: `npm run build`.
- Output directory: `Exercise00/web/dist` (set by `vercel.json`).
- API function source: `api/index.ts`; route rewrite is in root `vercel.json`.
- Do not configure a persistent local file store. User uploads go directly to Cloudinary.

## Environment

Follow [ENV_SETUP.md](ENV_SETUP.md). Add public Firebase/Pusher client configuration as Vite build variables. Keep Firebase Admin, MongoDB, Cloudinary secret, and Pusher secret values server-only. Set `WEB_ORIGIN` to the deployed site origin. Set the Vercel deployment URL as an authorized Firebase domain.

## Deployment checklist

- [ ] `npm ci`, typecheck, ESLint, unit/API tests, Playwright E2E, and production build pass locally.
- [ ] MongoDB Atlas has an allowlisted network configuration suitable for Vercel; connection reuse is enabled in the API module.
- [ ] Cloudinary restrictions and image limits are set; signed upload verification checks actual stored asset metadata.
- [ ] API CORS allows the deployed origin only.
- [ ] Vercel environment variables are complete and split between public client config and server secrets.
- [ ] Firebase authorized domains include the deployed hostname.
- [ ] No `.env`, private keys, storage secrets, or dead Heroku URLs are in the Git tree.
- [ ] Vercel preview is verified with `/api/health`, `/api/v2/posts`, SPA deep links, authenticated mutation, and direct media upload.

## Post-deployment checks

Open `/`, refresh a nested SPA route, request `/api/health`, and load `/api/v2/posts`. Confirm the API reports MongoDB state accurately. Sign in, upload a JPEG/PNG/WebP under 5 MB, and confirm Cloudinary ownership/size verification, MongoDB persistence, realtime event, and Sentry telemetry if configured.

## Troubleshooting

- **API 404:** check the root project directory and `/api/(.*)` rewrite.
- **CORS error:** set `WEB_ORIGIN` to the exact deployed origin and redeploy.
- **Firebase 401:** check Firebase project alignment, private key newline formatting, token freshness, and authorized domains.
- **MongoDB timeout:** check Atlas IP/network access, credentials, and serverless limits; do not open unrestricted production access as a shortcut.
- **Cloudinary signature failure:** verify cloud name, API key/secret, and system time; never expose the API secret to debug it in the browser.
- **Upload grant expired:** the post grant expires after 120 seconds; reselect and upload the file again. Cloudinary's upload signature has its own one-hour provider lifetime, so this configuration limits app persistence authorization and overwrite/replay scope rather than changing Cloudinary's signature lifetime.
- **Local MCP browser launch fails:** install Playwright Chromium with `npx playwright install chromium`; DevTools MCP also requires a supported Chrome/Chromium runtime.

No production deployment has been performed. Add credentials and verify the preview before creating a production deployment.

## Independent exercise deployment scope

The root Vercel adapter is the original Exercise 01 API paired with the Exercise 00 frontend. It does not publish four sites. Local independent websites are now runnable with the commands in README. A production rollout should use distinct projects and API origins for each website, with database credentials isolated per project. Exercise 02's workspace audit API requires access to the local source tree and remains a local service alongside MCP; do not deploy it as an unrestricted public scanning endpoint.

For the four-site extension, only local builds and browser behavior have been verified. No four-project Vercel rollout has been configured or executed. The root configuration remains a single-site baseline. Resolve the MongoDB driver security findings and verify credential-backed flows before publishing any production site.
