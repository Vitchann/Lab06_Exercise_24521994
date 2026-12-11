# Exercise 0 — React Foundation and Feed Hygiene

## Scope
Lab 6 Exercise 0 covers Exercises 0.1 and 0.2. Detailed requirements follow; implementation status is summarized here.

## Execution status

| Task ID | Work | Status |
|---|---|---|
| EX00-T01 | React 19, Vite, and strict TypeScript foundation | Completed |
| EX00-T02 | Zod feed/story types and runtime contracts | Completed |
| EX00-T03 | Modular Firebase sign-in and registration dialog | Completed; live auth needs credentials |
| EX00-T04 | Accessible responsive feed, semantic controls, stable keys | Completed |
| EX00-T05 | Native FormData direct upload with progress and validation | Completed; live storage needs credentials |
| EX00-T06 | Pusher delta synchronization, deduplication, and cleanup | Completed in code; live provider verification needs credentials |

## Task decomposition
### 0.1 — React 19, TypeScript strict mode, and authentication
- [ ] Review the current entry point, sign-in/sign-up flows, forms, and modals.
- [ ] Replace `ReactDOM.render` with `createRoot` from `react-dom/client`; verify the root element exists.
- [ ] Enable TypeScript strict mode and define types for users, credentials, and registration payloads without `any`.
- [ ] Add Zod schemas to validate credentials and registration data at runtime.
- [ ] If Firebase is used, migrate to the modular Firebase SDK v10+; prevent auth listeners from being recreated on every username keystroke and unsubscribe during cleanup.
- [ ] Use accessible native `<dialog>` elements; associate labels and inputs with `useId()`; handle forms with `onSubmit`.
- [ ] Remove obsolete `<center>` elements and make validation errors clear and associated with their fields.
- [ ] Use `VITE_*` variables only for public client configuration; never put secrets in client code.

### 0.2 — FormData, stable keys, and feed synchronization
- [ ] Remove the Node.js `form-data` package/import from browser code and remove manually set multipart `Content-Type` headers.
- [ ] Fix the `postDat` typo and related reference errors in post creation.
- [ ] Add stable `key={post._id}` values to post lists and stable keys to other mapped lists.
- [ ] Replace interactive `div` elements with semantic buttons that have accessible names and appropriate states.
- [ ] Use native browser `FormData` with `fetch` or XHR for file uploads; let the browser set the multipart boundary.
- [ ] Update the feed from Pusher event payloads; validate with Zod and deduplicate by `_id` instead of refetching the full collection for each delta.
- [ ] Clean up on unmount: unbind channel events, unsubscribe, and disconnect Pusher.
- [ ] Remove `console.log` from JSX and resolve related React warnings.

## Dependencies and order
Exercise 0.1 establishes the type, auth, and form foundations; Exercise 0.2 applies them to the feed and upload form. Legacy code can be reviewed in parallel, but final integration should use consistent types and schemas.

## Completion evidence
- The entry point uses `createRoot`; no `ReactDOM.render` remains.
- Forms have associated labels and validation; typing a username does not recreate the auth listener.
- Upload forms use native `FormData`; lists use stable keys.
- A delta event adds a new post exactly once, and Pusher resources are cleaned up on unmount.
- No console errors or warnings remain from the legacy issues in this scope.

## Independent website extension

- Frontend: `Exercise00/web`. Backend: `Exercise00/api`.
- Run both: `npm run dev:ex00` from the repository root.
- MongoDB database: `lab06_exercise00`. Live persistence awaits owner credentials.
- Implementation is built and the local browser flow was exercised. See `REPORT.md` for evidence and credential-dependent limits.
