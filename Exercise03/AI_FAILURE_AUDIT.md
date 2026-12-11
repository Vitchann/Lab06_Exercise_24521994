# AI Failure Audit

This log records implementation defects observed in this repository. It excludes hypothetical examples and distinguishes passing checks from unresolved environment behavior.

## AIF-001 — URL schema accepted a non-HTTPS scheme

- **Original prompt:** Validate feed records with a Zod URL schema.
- **Faulty output:** `mediaUrl: z.string().url()` accepted `javascript:` URLs in the Zod version used here.
- **Root cause:** A generic URL validator checks URL syntax but does not enforce an allowed protocol.
- **Verified fix:** The feed schema now uses `z.url({ protocol: /^https$/ })`; the fixture test rejects `javascript:`.
- **Verification:** `npm test` — 14 tests passed after the fix.
- **Related commit:** `3da2b55 feat(exercise00): add strict React 19 foundation`.

## AIF-002 — MCP protocol test exceeded its timeout under load

- **Original prompt:** Verify the custom MCP server over real stdio JSON-RPC.
- **Faulty output:** The integration test had Vitest's default 5-second limit while compiling the server and starting a child process; one parallel run timed out.
- **Root cause:** The test performs a TypeScript build and an MCP handshake, which can exceed the short default limit on this Windows environment.
- **Verified fix:** Set an explicit 20-second timeout for this integration test.
- **Verification:** A subsequent sequential `npm test` completed with 6 files and 14 tests passed.
- **Related commit:** `ca3c2f4 test(exercise02): verify MCP schemas transport and redacted findings`.

## AIF-003 — Approved patch tool targeted a stale workspace path

- **Original prompt:** Keep the patch tool restricted to the frontend source workspace.
- **Faulty output:** The implementation confined patches to the former `apps/web/src` location after the project was moved into `Exercise00/web/src`.
- **Root cause:** Workspace relocation did not update this independent path check in the QA agent.
- **Verified fix:** Both the allowed root and rejection message now target `Exercise00/web/src`.
- **Verification:** `npm run typecheck` and `npm run lint` passed after the correction; repository path references were reviewed.
- **Related commit:** `4e617fc fix(exercise02): confine approved patches to exercise sources`.

## Environment note

Playwright's two browser assertions passed on the configured Vite server, but the local Windows runner did not exit cleanly after reporting the results. This remains an environment-level verification limitation; it is not recorded as a verified fix. GitHub Actions has not been run remotely.

## AIF-004 — ESLint scanned the locally installed browser bundle

- **Original prompt:** Make ESLint cover project JavaScript and TypeScript without suppressing source errors.
- **Faulty output:** The flat config ignored `node_modules` and build output but not `.playwright-browsers`; lint reported `chrome is not defined` in downloaded Chromium extension files.
- **Root cause:** Playwright browser binaries were installed inside the workspace for sandboxed E2E execution and ESLint does not read `.gitignore` automatically.
- **Verified fix:** Added explicit ignores for local Playwright browser downloads, test results, and reports.
- **Verification:** `npm run lint` — passed after the ignore rule was added.
- **Related commit:** `c121309 fix(ci): exclude local browser downloads from lint`.
