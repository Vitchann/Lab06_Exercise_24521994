# Exercise 3 — Governance, CI, and Career Readiness

## Scope
Implementation status is summarized below; detailed assignment requirements follow.

## Execution status

| Task ID | Work | Status |
|---|---|---|
| EX03-T01 | Root and package-scoped repository instructions | Completed |
| EX03-T02 | ESLint, TypeScript, Vitest, and Playwright configuration | Completed |
| EX03-T03 | Required GitHub Actions checks without production credentials | Implemented; CI not run on GitHub |
| EX03-T04 | Unit, API integration, and browser E2E coverage | Unit/API and both local E2E tests passed |
| EX03-T05 | Environment, Vercel deployment, and career readiness guidance | Completed; deployment not performed |
| EX03-T06 | Security and AI failure audit records | Completed; project-level audit is at the repository root |

The status table reports implementation progress. The checklists below preserve the assignment requirements for review; credential-dependent production checks remain deployment checklist items.
Exercise 3 includes Exercise 3.1 (AGENTS.md and verification CI gates) and Exercise 3.2 (web developer skills for 2026). The PDF also describes Sprint 3 and the live defense; related evidence is included below.

## Task decomposition
### 3.1 — Repository rules and CI
- [ ] Create a root `AGENTS.md` covering setup, repository structure, lint/typecheck/test commands, coding rules, security boundaries, and PR validation.
- [ ] Add package-level `AGENTS.md` files only when packages need local commands or rules; define their scope and inheritance.
- [ ] Create a GitHub Actions workflow for pull requests that runs `tsc --noEmit`, ESLint, Vitest, and Playwright E2E.
- [ ] Organize jobs, caching, and artifacts so each gate's failure is clear; do not expose secrets in logs.
- [ ] Add regression tests for issues fixed in earlier exercises; cover critical user flows with E2E tests.
- [ ] Confirm the gates can run locally and in CI, and that documented commands match the workflow.

### 3.2 — Skills and career evidence
- [ ] Build a skills matrix from the PDF: TypeScript strict/Zod; modern React; backend/auth/security; CI/CD/observability; AI verification; MCP and accessibility.
- [ ] Link each skill to concrete repository evidence (module, workflow, schema, test, or report), not just a list of technologies.
- [ ] Record gaps and next steps; distinguish core assignment requirements from career-awareness topics.
- [ ] Prepare to explain architecture, security decisions, and verification methods during the live defense.

### Related verification record
- [ ] Maintain the root `AI_FAILURE_AUDIT.md` for AI failures actually encountered: prompt, faulty output, root cause, and verified fix/tests.
- [ ] Keep commits small and descriptive; PRs should state changes, checks run, and known risks or remaining work.
- [ ] Summarize CI and accessibility results and relevant environment limits for the defense.

## Completion criteria
- A new contributor can set up the project and find the correct verification commands in the documentation.
- Pull requests run typecheck, lint, unit, and E2E gates; repository settings block merging when required checks fail.
- The Exercise 3.2 skills matrix links to concrete repository evidence and distinguishes implemented work from market claims in the PDF.
- The AI failure audit records only real events and includes verification evidence.

## Independent website extension

- Frontend: `Exercise03/web`. Backend: `Exercise03/api`.
- Run both: `npm run dev:ex03` from the repository root.
- MongoDB database: `lab06_exercise03`. Live persistence awaits owner credentials.
- Implementation is built and the local browser flow was exercised. See `REPORT.md` for evidence and credential-dependent limits.
