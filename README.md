# Lab 6 — Verified Media and Developer QA

An educational React 19 + TypeScript application, Express media API, Custom MCP audit server, and bounded QA agent. It supports credential-free demo mode and can be configured for Firebase, MongoDB, Cloudinary, Pusher, and an LLM provider.

## Requirements
- Node.js 22.12 or newer and npm 10 or newer.
- Copy the relevant `.env.example` files to `.env` only when configuring real services.

## Run locally
```bash
npm ci
npm run dev
```
The web application runs on Vite's local port and the API on port 4000. Without credentials, the UI uses clearly labeled demo mode; the API still serves its demo feed and health status. Mutations that need authentication or persistent storage explain which service must be configured.

## Verification
```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

## Documentation
- [Environment setup](Exercise03/docs/ENV_SETUP.md)
- [Deployment preparation](Exercise03/docs/DEPLOYMENT.md)
- [Skills and interview readiness](Exercise03/docs/CAREER_READINESS.md)
- [AI failure audit](Exercise03/AI_FAILURE_AUDIT.md)

See [AGENTS.md](AGENTS.md) for repository constraints. Real service integrations require credentials listed in the environment guide; no credentials are stored here.
