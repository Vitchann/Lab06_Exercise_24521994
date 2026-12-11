# Project Rules — Exercise 0

These rules apply to Exercises 0.1–0.2 and supplement the Lab 6 PDF requirements.

## Types and runtime validation
- Enable TypeScript `strict`; do not use `any` to bypass type errors.
- Treat data from external boundaries (forms, APIs, Pusher) as `unknown` and validate it with Zod before use.
- Keep schemas and inferred types in sync; do not assume network data is valid because an interface exists.

## React, forms, and accessibility
- Use React 19 `createRoot`; do not reintroduce `ReactDOM.render`.
- Handle forms with `onSubmit`; associate inputs with labels and make errors perceivable to assistive technology.
- Use `<button>` for interactive actions with meaningful accessible names; use `aria-pressed` for toggle state where appropriate.
- Give mapped elements stable keys from data IDs; avoid indexes when list order can change.
- Do not put logging or debugging expressions in JSX.

## Authentication, network, and files
- Use the Firebase modular SDK where applicable; keep auth listener lifetimes stable and clean them up explicitly.
- The client must not contain storage or API secrets. `VITE_*` variables are for public values only.
- Use native `FormData`; do not import Node.js `form-data` or set multipart boundaries manually.
- Unbind, unsubscribe, and disconnect Pusher resources at the correct lifecycle boundary; deduplicate feed deltas by `_id`.

## Scope boundaries
- Do not add `gridfs-stream`, dead Heroku endpoints, removed React APIs, or Node-only dependencies to the browser bundle.
- Do not implement signed URL generation or Exercise 1 backend changes except for a temporary integration adapter; upload backend work belongs to Exercise 1.
- Document assumptions and required configuration; never put real credentials in documentation or the repository.
