# Repository Guide

## Stack and layout
- `Exercise00/web`: React 19, Vite, TypeScript strict, Firebase modular auth, Zod, Pusher.
- `Exercise01/api`: Express 5, Mongoose 8, Firebase Admin, Cloudinary signed direct uploads.
- `Exercise02/mcp-audit-server`: MCP v2 stdio server and read-only audits.
- `Exercise02/qa-agent`: bounded ToolLoopAgent integration; no autonomous file writes.

## Setup and commands
- Install: `npm ci` (Node.js 22.12+).
- Local apps: `npm run dev`; web only: `npm run dev:web`; API only: `npm run dev:api`.
- Typecheck, lint, unit tests, E2E, production build: `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build`.
- Environment setup: `Exercise03/docs/ENV_SETUP.md`; deployment: `Exercise03/docs/DEPLOYMENT.md`.

## Engineering rules
- Validate untrusted data with Zod; do not use `any`.
- Keep secrets server-side. Never use real credentials in tests, docs, or commits.
- Upload media directly to Cloudinary using short-lived server signatures; verify uploaded asset ownership and size before persisting a post.
- Preserve accessible names, semantic controls, stable data keys, and cleanup for subscriptions/listeners.
- MCP stdout is protocol-only; logs go to stderr. Audit tools are read-only and confined to the workspace.
- QA agent loops are bounded to 20 tool steps. Any mutating tool requires explicit approval and must not run automatically.
- Do not claim a check passed unless its command completed successfully. Keep audit entries factual.

## Pull requests
- CI gates typecheck, lint, unit/integration tests, Playwright E2E, and build.
- Describe behavior, security impact, checks actually run, and any credential-dependent limitations.

## Independent exercise extension

Every `ExerciseXX` now contains `web/` and `api/`. Use `npm run dev:ex00`, `npm run dev:ex01`, `npm run dev:ex02`, and `npm run dev:ex03`, or `npm run dev:all`. Default frontend/API port pairs are 5173/4000, 5181/4100, 5182/4200, and 5183/4300. Each API has its own environment file and MongoDB database. The original MCP server and QA agent remain under Exercise02.
