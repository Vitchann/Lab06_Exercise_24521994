# Environment Setup

No real credentials are included in this repository. The frontend and API remain usable in labeled demo mode, and CI uses fixtures without contacting paid services.

## Variable map

| Variable | App | Visibility | Required when | Notes |
|---|---|---|---|---|
| `VITE_API_BASE_URL` | Web | Public | Local API integration | Use `http://127.0.0.1:4000` locally; leave empty on same-origin Vercel. |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` | Web | Public Firebase client config | Firebase sign-in | Firebase web config is public; secure access with Firebase Auth and API token verification. |
| `VITE_PUSHER_KEY`, `VITE_PUSHER_CLUSTER` | Web | Public | Realtime feed | Public browser key and cluster only. |
| `VITE_SENTRY_DSN` | Web | Public ingest DSN | Production telemetry | Optional; leave blank to disable Sentry. |
| `PORT`, `NODE_ENV`, `WEB_ORIGIN` | API | Server config | API startup | `WEB_ORIGIN` is a comma-separated allowlist. |
| `MONGODB_URI` | API | Server-only secret | Persistent posts | Use a database user with least privilege and restrict Atlas network access. |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | API | Server-only credentials | Verify Firebase ID tokens | Store the private key with literal `\n` line breaks in managed environment settings. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` | API + public signed response | Public identifiers | Signed media uploads | The API key is public; API secret is not. |
| `CLOUDINARY_API_SECRET` | API | Server-only secret | Signed media uploads | Must never appear in web build variables or browser bundles. |
| `MEDIA_SIGNING_SECRET` | API | Server-only secret | Short-lived post authorization | Optional dedicated HMAC key (minimum 32 characters); defaults to the Cloudinary API secret if omitted. |
| `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER` | API | Mixed | Realtime publishing | `PUSHER_KEY` and cluster are also configured in the web app; secret/app ID remain server-only. |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | QA agent | Server-only | Live LLM QA agent | Without a key, the runner performs direct read-only MCP audits and explicitly reports that no model was called. |

## Firebase

1. Create a Firebase project in the Firebase console.
2. Add a Web app and copy its `apiKey`, `authDomain`, `projectId`, and `appId` into `Exercise00/web/.env` using `Exercise00/web/.env.example` as the template.
3. In Authentication → Sign-in method, enable Email/Password.
4. Add the local and deployed web origins to Authentication → Settings → Authorized domains.
5. In project settings, create a service account for the API. Store its project ID, client email, and private key in `Exercise01/api/.env`; keep that file out of Git.
6. The API checks Firebase revocation when verifying ID tokens. The private key is never sent to the browser.

## MongoDB Atlas

1. Create an Atlas project and cluster; create a dedicated database user.
2. Add the local development IP to the network access list. Avoid `0.0.0.0/0` for production.
3. Copy the Node.js connection string to `MONGODB_URI` in `Exercise01/api/.env`; URL-encode special characters in the password.
4. Start the API and request `GET /api/health`. `database` should report `connected`.
5. The API creates the Post indexes from its Mongoose schema. Do not store image binaries in MongoDB.

## Cloudinary

1. Create a Cloudinary account and find cloud name, API key, and API secret in the dashboard.
2. Put all three in the API environment only. The cloud name and API key are public identifiers; the API secret is private.
3. Configure account upload restrictions for image formats and a 5 MB maximum where available; the API also checks the stored asset's owner folder, resource type, actual byte size, format, and canonical URL before saving a post.
4. Cloudinary upload signatures themselves remain valid for one hour from their signed timestamp. The API separately issues a 120-second HMAC upload grant bound to the user, media ID, MIME type, and declared size; post persistence checks that grant and verifies actual stored bytes. A unique media ID and signed `overwrite=false` prevent replacing an asset with a replayed signature. If a strict provider-side lifetime of two minutes is mandatory, select R2/S3 presigned PUT instead.
4. Ensure the account accepts browser signed uploads. No unsigned upload preset or secret is embedded in the client.

## Pusher

1. Create a Channels app and select its cluster.
2. Add the app ID, key, secret, and cluster to the API environment. Add only the key and cluster to the Web environment.
3. The browser subscribes to the `posts` channel and `inserted` event. The API publishes only after MongoDB persistence succeeds.
4. If Pusher is not configured, feed loading still works; realtime updates are disabled without crashing the app.

## LLM provider

1. Create an Anthropic API key when you are ready to enable live QA agent runs.
2. Set `ANTHROPIC_API_KEY` and optionally `ANTHROPIC_MODEL` in the local QA process environment or secret manager.
3. Run `npm run qa-agent`. Without the key, read-only audits run directly and the CLI states that no LLM was called.
4. Do not use `VITE_` variables for LLM credentials. Patch tools are bounded and require host approval.

## Local setup and connection checks

1. Copy `Exercise00/web/.env.example` to `Exercise00/web/.env` and `Exercise01/api/.env.example` to `Exercise01/api/.env` only when you want real integrations.
2. Run `npm ci` and `npm run dev`; the web app uses Vite and proxies `/api` to the local API.
3. Check `GET http://127.0.0.1:4000/api/health` and `GET http://127.0.0.1:4000/api/v2/posts`.
4. Try sign-in in the UI to check Firebase. A successful sign-in allows API mutations; without Firebase configuration the feed remains demo/read-only.
5. Upload one allowed image and confirm progress, Cloudinary asset verification, MongoDB post persistence, then a Pusher event if configured.

## Vercel environment variables

Set Web `VITE_*` variables for the Production/Preview environments as needed. Set API-only variables (`MONGODB_URI`, Firebase service account fields, Cloudinary API secret, Pusher secret) as server environment variables without a `VITE_` prefix. Use separate development, preview, and production credentials. After changing build-time `VITE_*` variables, redeploy so Vite rebuilds the client.
