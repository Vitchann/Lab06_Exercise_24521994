# AI Failure Audit

This is a project-level audit of AI implementation work across Exercises 00–03. Entries cover observed defects only; external service limitations and upstream vulnerabilities are reported separately.

## Exercise 00 — Frontend

### AIF-001 — URL schema accepted a non-HTTPS scheme

- **Original prompt:** Validate feed records with a Zod URL schema.
- **Faulty output:** `mediaUrl: z.string().url()` accepted `javascript:` URLs in the Zod version used here.
- **Root cause:** URL syntax validation does not by itself enforce an allowed protocol.
- **Verified fix:** The feed schema uses `z.url({ protocol: /^https$/ })`; the fixture test rejects `javascript:`.
- **Verification:** `npm test` — 14 tests passed after the fix.
- **Related commit:** `3da2b55 feat(exercise00): add strict React 19 foundation`.

## Exercise 01 — Backend and database

No AI implementation failure was confirmed in the API integration tests. Live Firebase, MongoDB Atlas, Cloudinary, and Pusher verification remains unavailable without credentials. The MongoDB driver findings are upstream dependency vulnerabilities and are recorded in `Exercise03/SECURITY_AUDIT.md`, not attributed to an AI code failure.

## Exercise 02 — MCP and QA agent

### AIF-002 — MCP protocol test exceeded its timeout under load

- **Original prompt:** Verify the custom MCP server over real stdio JSON-RPC.
- **Faulty output:** The integration test used Vitest's default 5-second limit while compiling the server and starting a child process; one parallel run timed out.
- **Root cause:** The test compiles TypeScript and starts an MCP handshake, which exceeded the short default limit on this Windows environment.
- **Verified fix:** Set an explicit 20-second timeout for the integration test.
- **Verification:** Sequential `npm test` — 6 files and 14 tests passed.
- **Related commit:** `ca3c2f4 test(exercise02): verify MCP schemas transport and redacted findings`.

### AIF-003 — Approved patch tool targeted an obsolete workspace path

- **Original prompt:** Restrict approved patches to the frontend source directory.
- **Faulty output:** The patch tool restricted writes to the old `apps/web/src` path after the app moved to `Exercise00/web/src`.
- **Root cause:** The path guard was not updated during workspace relocation.
- **Verified fix:** The allowed root and rejection message now use `Exercise00/web/src`, with hash comparison and containment checks intact.
- **Verification:** `npm run typecheck` and `npm run lint` — passed after the correction.
- **Related commit:** `4e617fc fix(exercise02): confine approved patches to exercise sources`.

## Exercise 03 — CI and governance

### AIF-004 — ESLint scanned the locally installed browser bundle

- **Original prompt:** Lint project JavaScript and TypeScript without suppressing source errors.
- **Faulty output:** ESLint reported undefined `chrome` globals in files downloaded under `.playwright-browsers`.
- **Root cause:** ESLint flat config does not automatically use `.gitignore`; the browser cache lives inside the workspace for this environment.
- **Verified fix:** Added explicit ignores for Playwright browser downloads and generated test reports.
- **Verification:** `npm run lint` — passed after the ignore rule was added.
- **Related commit:** `c121309 fix(ci): exclude local browser downloads from lint`.

### AIF-005 — E2E run reused an unrelated local website

- **Original prompt:** Run Playwright against the exercise frontend.
- **Faulty output:** The initial E2E config reused an existing service on port 5173 and asserted against unrelated page content.
- **Root cause:** The test server used a shared default port and the Vite root was not explicit.
- **Verified fix:** Playwright now points to `Exercise00/web`, uses the exercise Vite config and a dedicated strict port, and reuses only that configured local server.
- **Verification:** `npm run test:e2e` with the exercise Vite server already running — 2 tests passed.
- **Related commit:** `7452202 chore(lab06): organize exercise workspaces and quality gates`.

## Assessment summary

Observed AI implementation defects were corrected and verified with the commands above. The Playwright tests pass when run against the correctly started exercise server. GitHub Actions and external deployments have not been run remotely. No credentials, test results, or LLM outputs have been fabricated.

## Independent website extension � observed corrections

### AIF-006 � Untyped cached Mongoose model created incompatible overloads

- **Original prompt:** Give each Exercise its own frontend, API and database.
- **Faulty output:** `mongoose.models.Exercise00Post ?? mongoose.model(...)` combined an untyped cached model with an inferred model; TypeScript reported TS2349 on `find()` and `create()`. The same pattern appeared in the new Exercise 02 and 03 APIs.
- **Root cause:** The two sides of the union exposed incompatible generic overloads.
- **Verified fix:** Explicit record types, typed schemas and `Model<Record>` cache types align both sides. Typecheck passed afterward.
- **Verification:** `npm run typecheck` passed for all ten workspaces; `npm test` passed 21 tests.
- **Related change:** Independent exercise API implementation commits.

### AIF-007 � New frontend compiler settings emitted files beside source

- **Original prompt:** Build independent React frontends under each exercise folder.
- **Faulty output:** New frontend tsconfig files omitted `noEmit`, so `tsc -b` created `main.js`, `main.js.map` and `main.d.ts` in `src`.
- **Root cause:** Shared compiler defaults allow emit and the frontend had no explicit override.
- **Verified fix:** Enabled `noEmit` in all added frontend configs and removed only the generated files from the new source directories.
- **Verification:** `npm run build` passed and Vite builds the TypeScript entrypoints.
- **Related change:** Independent frontend workspace configuration commits.

### AIF-008 � Audit dashboard resolved the workspace relative to the launch directory

- **Original prompt:** Run the real workspace audits from a separate Exercise 02 API.
- **Faulty output:** Launching the compiled API from the repository root computed an incorrect workspace; the audit returned ENOENT for `Exercise00/web/src`.
- **Root cause:** The fallback assumed the current working directory was always the API package directory.
- **Verified fix:** Discover the root using module-relative and current-directory candidates, validate the expected source path, and handle empty workspace variables.
- **Verification:** The real audit API test passed; the browser clicked Run workspace audit and displayed its actual result.
- **Related change:** Exercise 02 web/API workspace implementation commit.
