# Lab 6 — Verified Media and Developer QA

An educational full-stack project covering a React frontend, secure media API, custom MCP tools, and automated QA. Demo mode and automated checks work without production credentials.

Exercises 00 and 01 form the application stack: frontend, backend API, and MongoDB persistence. Exercises 02 and 03 add the MCP/QA tools and repository governance required by the lab; they are not separate user-facing apps.

![Exercise 00 evidence feed](Exercise00/screenshots/evidence-feed.png)

## Exercises

- **Exercise 00 — Frontend:** React 19, Vite, strict TypeScript, Firebase modular auth, accessible forms, validated feed data, Pusher deltas, and direct media uploads. [Report](Exercise00/REPORT.md) · [Sign-in screen](Exercise00/screenshots/sign-in-dialog.png) · [Mobile screen](Exercise00/screenshots/feed-mobile.png)
- **Exercise 01 — Backend:** Express 5, Mongoose 8, Firebase token checks, Cloudinary signing and asset verification, post APIs, and health checks. [Report](Exercise01/REPORT.md)
- **Exercise 02 — MCP and QA agent:** Read-only security/accessibility tools and a bounded ToolLoopAgent with human approval for patches. [Report](Exercise02/REPORT.md)
- **Exercise 03 — Governance:** CI gates, setup and deployment guides, security audit, and career readiness. [Report](Exercise03/REPORT.md)

The cross-exercise summary is in [FINAL_REPORT.md](FINAL_REPORT.md). Implementation status is recorded in each `TASK_DECOMPOSITION.md`.

The project-level AI implementation assessment is in [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md).

## Run locally

Requirements: Node.js 22.12+ and npm 10+.

```bash
npm ci
npm run dev
```

The web app runs on port 5173 and the API on port 4000. Without credentials, the feed uses labeled demo data. Authenticated uploads and persistent posts require the services listed in [Exercise03/docs/ENV_SETUP.md](Exercise03/docs/ENV_SETUP.md).

## Verify

```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

## Architecture

| Path | Purpose |
|---|---|
| `Exercise00/web` | React and Vite frontend |
| `Exercise01/api` | Express API and MongoDB models |
| `Exercise02/mcp-audit-server` | MCP stdio server and audit tools |
| `Exercise02/qa-agent` | ToolLoopAgent and approval-gated patch workflow |
| `Exercise03/docs` | Environment, deployment, and career guides |

Vercel configuration serves the SPA and exposes the Express API through a serverless entry point. MCP stdio and browser automation are local developer tools.

## Current limitations

- Live Firebase, MongoDB, Cloudinary, Pusher, and LLM integrations need owner-supplied credentials; none are included.
- `npm audit --omit=dev` reports two critical vulnerabilities in the MongoDB driver required by the lab-mandated Mongoose 8. See [the security audit](Exercise03/SECURITY_AUDIT.md). Production deployment should wait for a compatible patched dependency.
- Unit and API tests pass. Both Playwright UI tests pass locally when Vite is already running on the configured test port; remote CI has not been run.
- No external deployment has been performed.
