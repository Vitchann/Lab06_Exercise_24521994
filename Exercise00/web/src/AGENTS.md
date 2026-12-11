# Web Package Rules

- Use TypeScript strict mode, React 19 `createRoot`, semantic HTML, and Zod at network boundaries.
- Browser environment variables are public. Never add server credentials to `VITE_*` variables.
- Use native FormData for Cloudinary uploads, validate MIME and size before requesting signatures, and show progress/errors.
- Clean up Firebase and Pusher subscriptions. Deduplicate feed events by `_id`.
- Keep demo mode visibly distinct and never report demo actions as production persistence.
