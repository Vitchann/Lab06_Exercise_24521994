# Exercise 1 — Direct Media Storage and Backend APIs

## Scope
Lab 6 Exercise 1 covers Exercise 1.1 (storage architecture) and Exercise 1.2 (Express 5 signing API and Multer). Sprint 2 describes end-to-end upload integration. Implementation status is summarized here.

## Execution status

| Task ID | Work | Status |
|---|---|---|
| EX01-T01 | Express 5 API, configuration, and centralized errors | Completed |
| EX01-T02 | Mongoose 8 Post schema, indexes, and connection reuse | Completed; dependency audit risk recorded separately |
| EX01-T03 | Firebase Admin bearer verification and protected signing | Implemented; needs external credentials for live verification |
| EX01-T04 | Cloudinary direct signed uploads and 5 MB MIME allowlist | Implemented; provider signature has a one-hour provider lifetime |
| EX01-T05 | Verify stored asset ownership, bytes, format, and URL before persistence | Implemented; needs Cloudinary credentials for live verification |
| EX01-T06 | GET/POST post APIs, Pusher event, health endpoint, integration tests | Implemented; live MongoDB/Pusher verification needs credentials |

## Task decomposition
### 1.1 — Replace GridFS with direct signed uploads
- [ ] Choose the object storage provider (R2/S3 or Cloudinary), bucket, public/CDN URL strategy, and required CORS configuration.
- [ ] Design the three-step flow: client requests a signed URL with MIME type and byte size; client uploads directly to storage; client sends lightweight metadata and the immutable URL to the posts API.
- [ ] Define request/response contracts for signing and post creation; validate payloads at runtime.
- [ ] Bind signed URLs to content type, object key, and a short expiration; limit permissions to the intended object and operation.
- [ ] Ensure the primary upload path does not route binary media through application server memory.
- [ ] Remove the old GridFS dependencies and flow; do not store binary media in MongoDB.
- [ ] Configure backend secrets through environment variables and provide a `.env.example` without secret values.

### 1.2 — Express 5, Mongoose 8, and ingestion safeguards
- [ ] Add `POST /api/v2/media/sign` protected by Firebase Bearer token authentication.
- [ ] Validate input with Zod: allow only `image/jpeg`, `image/png`, and `image/webp`, up to 5 MB; return HTTP 400 for invalid input.
- [ ] Return HTTP 401 when the token is missing or invalid; never sign a URL before authentication.
- [ ] Generate short-lived presigned URLs bound to Content-Type; generate object keys on the server.
- [ ] Define a Mongoose 8 Post schema with at least `authorUid`, `mediaUrl`, `caption`, and `timestamps: true`; add an index for `{ createdAt: -1 }` queries.
- [ ] Add an endpoint to save post metadata after upload; protect all mutations.
- [ ] Use async/await with Express 5 native error propagation; remove Mongoose 5 callback patterns and obsolete connection flags.
- [ ] If small avatars are proxied through Multer, use a patched version (the PDF specifies `>= 2.3.0`), cap files at 5 MB, and verify magic bytes.
- [ ] Check direct-upload CORS configuration and storage error handling; keep storage secrets out of the client bundle.

## Integration flow and acceptance checks
- Client submits file metadata → server authenticates and validates → server returns a signed URL → client PUTs binary directly to storage → client POSTs metadata and CDN URL with a Bearer token → MongoDB stores metadata.
- Files over 5 MB or disallowed MIME types are rejected with HTTP 400; missing tokens are rejected with HTTP 401.
- Check successful uploads, expired URLs, mismatched Content-Type, storage errors, and newest-first queries by `createdAt`.
- Confirm the client bundle contains no storage secrets and no GridFS dependencies or dead Heroku URLs remain.

## Independent website extension

- Frontend: `Exercise01/web`. Backend: `Exercise01/api`.
- Run both: `npm run dev:ex01` from the repository root.
- MongoDB database: `lab06_exercise01`. Live persistence awaits owner credentials.
- Implementation is built and the local browser flow was exercised. See `REPORT.md` for evidence and credential-dependent limits.
