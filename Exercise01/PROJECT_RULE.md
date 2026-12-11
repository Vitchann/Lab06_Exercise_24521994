# Project Rules — Exercise 1

These rules apply to Exercises 1.1–1.2. Keep the client, API, and object storage boundaries defined by Lab 6.

## Upload security
- The primary media flow uploads directly from the client to R2/S3/Cloudinary with a signed request; the API grants limited access and stores metadata only.
- The signing endpoint requires a valid Firebase Bearer ID token before issuing a URL.
- Accept only allowed MIME types and files up to 5 MB; validate input metadata and bind the signed request accordingly.
- Signed URLs must be short-lived and scoped to the intended object, method, and content type; never return credentials or signing secrets to the client.
- Do not trust client-provided extensions or MIME types for proxied files; verify magic bytes.
- Use Multer only when proxying small avatars is necessary, and use a patched version specified by the PDF (`>= 2.3.0`) with an explicit file-size limit.

## Backend and data
- Use Express 5 async handlers and centralized error middleware; do not add legacy Mongoose callbacks or deprecated connection flags.
- Store post metadata, not binary media, in the Mongoose Post model. Enable timestamps and index feed queries by descending `createdAt`.
- Protect every mutation with authentication; validate requests at runtime and return defined error codes.
- Keep secrets in the backend environment; commit a `.env.example` with variable names and placeholders only, never `.env`.
- Do not add GridFS, `gridfs-stream`, dead Heroku endpoints, or upload flows that route media through server memory.

## Integration contract
- Use the `/api/v2` namespace and keep signing and post-creation contracts consistent between client and API.
- The client stores the CDN URL and metadata only after upload succeeds; expose clear pending, progress, and error states.
- Restrict CORS to expected application origins and allow the headers required by signed PUT uploads.
