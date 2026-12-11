# Lab 6 - Four Full-Stack Websites

Each Exercise has its own React frontend, Express backend and isolated MongoDB database. The demo screens run without production credentials.

![Community feed](Exercise00/screenshots/evidence-feed.png)

## Run locally

Use Node.js 22.12+ and npm 10+.

```bash
npm ci
npm run dev:ex00
```

Run one website using `npm run dev:ex01`, `npm run dev:ex02` or `npm run dev:ex03`. Use `npm run dev:all` to launch all four.

| Exercise | Frontend port | API port | MongoDB database | Report |
|---|---:|---:|---|---|
| 00 - Community feed | 5173 | 4000 | lab06_exercise00 | [Report](Exercise00/REPORT.md) |
| 01 - Secure media | 5181 | 4100 | lab06_exercise01 | [Report](Exercise01/REPORT.md) |
| 02 - QA workbench | 5182 | 4200 | lab06_exercise02 | [Report](Exercise02/REPORT.md) |
| 03 - Verification desk | 5183 | 4300 | lab06_exercise03 | [Report](Exercise03/REPORT.md) |

Each Exercise owns `web/`, `api/`, `screenshots/`, `REPORT.md`, `TASK_DECOMPOSITION.md` and `PROJECT_RULE.md`. Exercise 02 additionally owns the MCP server and QA agent.

## Configuration

Copy each required `.env.example` to `.env` inside that package. Server credentials stay in `api/.env`; public Firebase client configuration belongs in `web/.env`. The frontend uses Vite's same-origin API proxy locally. [Environment setup](Exercise03/docs/ENV_SETUP.md) describes the external services.

MongoDB database names isolate exercise data even when the same cluster URI is used. Without credentials, media mutations explain the missing configuration and audit runs are marked as not persisted.

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

## Reports and UI captures

- [Final report - Word](FINAL_REPORT.docx)
- [Final report - Markdown](FINAL_REPORT.md)
- [AI failure audit](AI_FAILURE_AUDIT.md)
- [Exercise 00 desktop UI](Exercise00/screenshots/evidence-feed.png)
- [Exercise 00 sign-in UI](Exercise00/screenshots/sign-in-dialog.png)
- [Exercise 00 mobile UI](Exercise00/screenshots/feed-mobile.png)
- [Exercise 01 UI](Exercise01/screenshots/media-api-dashboard.png)
- [Exercise 02 UI](Exercise02/screenshots/qa-workbench.png)
- [Exercise 03 UI](Exercise03/screenshots/verification-dashboard.png)

All captures are separate screenshots of the running frontend. See the reports for credential-dependent limitations and actual verification results.

## Deployment and security

The existing root Vercel configuration describes the original frontend/API deployment. Four separate Vercel projects require per-exercise configuration; see [deployment guide](Exercise03/docs/DEPLOYMENT.md). MCP tools and workspace scans run locally.

The Mongoose 8 MongoDB driver has two critical dependency findings. See [security audit](Exercise03/SECURITY_AUDIT.md) before production deployment. No remote push or external deployment has been performed.
