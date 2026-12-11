# API Package Rules

- Validate request bodies and query values with Zod before using them.
- All state-changing routes require verified Firebase ID tokens.
- Cloudinary signing and asset verification remain server-only; never log signatures, tokens, or credential values.
- Use async Express 5 routes and let centralized middleware format failures.
- Mongoose connection state is shared across serverless invocations; do not open a connection per request.
- Keep demo feed data read-only. Do not imply a demo post was persisted.
