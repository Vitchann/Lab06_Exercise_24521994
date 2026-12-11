# Exercise 3.2 — Web Developer Skills and Interview Preparation

The PDF presents market statistics and projections as course context. This checklist focuses on demonstrable engineering skills in this repository and does not independently validate those statistics.

| Skill area | Evidence to demonstrate | Interview preparation |
|---|---|---|
| TypeScript and runtime contracts | `strict` compiler settings and Zod validation at network boundaries | Explain why compile-time types do not validate JSON or uploaded media. |
| Modern React | React 19 `createRoot`, accessible forms, feed delta deduplication, cleanup | Trace a Pusher event through schema validation and atomic state update. |
| Secure backend and storage | Express 5 async routes, Firebase token verification, short-lived Cloudinary signatures, asset ownership/size checks | Explain which side holds each credential and how an upload becomes a persisted post. |
| Verification discipline | Vitest, API integration tests, Playwright E2E, required CI checks | Describe one failure found by a test and the evidence that the fix works. |
| CI/CD and operations | GitHub Actions, health endpoint, Vercel config, Sentry opt-in | Explain preview vs production configuration and serverless database reuse. |
| MCP and AI governance | MCP v2 schemas, bounded ToolLoopAgent, read-only audits, approval-gated patch tool | Explain stdout framing, workspace path boundaries, and how a human approval is enforced. |
| Accessibility | Semantic buttons, labels, keyboard focus, browser accessibility checks | Distinguish static heuristics from an actual WCAG conformance audit. |

## Suggested defense outline

1. Sketch the browser → Firebase token → signing API → Cloudinary → asset verification → MongoDB sequence.
2. Explain demo-mode boundaries and why missing credentials do not crash the app.
3. Show one schema validation boundary and the Pusher `_id` deduplication/cleanup path.
4. Demonstrate CI commands and a browser test; report exact results, including any blocked external integrations.
5. Explain the MCP step limit and why patch application requests explicit host approval.
