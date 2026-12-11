# Project Rules — Exercise 3

These rules apply to Exercises 3.1–3.2, CI, and the Lab 6 defense record.

## Repository governance
- The root `AGENTS.md` is the shared guide for environment setup, commands, style, security boundaries, and PR criteria.
- Package-level instructions may add local rules but must not conflict with the root rules.
- Document only commands that exist in the project; update the documentation when the workflow changes.

## Quality gates
- Pull requests must run TypeScript `tsc --noEmit`, ESLint, Vitest, and Playwright E2E as required by Lab 6.
- Failures must make CI fail clearly; do not disable gates or lower requirements just to get a green pipeline.
- Regression tests should reproduce relevant defects before a fix is considered verified.
- Do not put credentials in workflows or logs; use the CI secret store and grant only the required permissions.

## AI, audit, and skills reporting
- Treat AI output as unverified; check it against code, schemas, tests, or technical documentation.
- `AI_FAILURE_AUDIT.md` records only failures or hallucinations that actually occurred, including the prompt, faulty output, root cause, and verified fix/tests.
- Do not claim a command, test, deployment, or data check was completed without evidence.
- Distinguish lab requirements from market statistics or claims quoted in the PDF; career-awareness topics are not automatically mandatory coding tasks.
- Each PR/commit should be reviewable and report verification results honestly.
