# Exercise 2 — MCP Server and Agentic QA

## Scope
Implementation status is summarized below; detailed assignment requirements follow.

## Execution status

| Task ID | Work | Status |
|---|---|---|
| EX02-T01 | TypeScript MCP stdio server and validated tool schemas | Completed |
| EX02-T02 | Read-only secret and accessibility audits with workspace confinement | Completed |
| EX02-T03 | Structured, redacted MCP outputs and JSON-RPC integration test | Completed |
| EX02-T04 | Bounded ToolLoopAgent and provider abstraction | Completed; no live LLM call made |
| EX02-T05 | Patch proposal, approval gate, path/hash verification | Completed |
| EX02-T06 | Optional Playwright MCP and Chrome DevTools MCP connections | Implemented; live browser diagnostics require local browser session |
Exercise 2 includes Exercise 2.1 (Custom MCP Server v2) and Exercise 2.2 (ToolLoopAgent with Playwright/DevTools MCP). Sprint 3 combines secret scanning and WCAG checks. Detailed requirements follow the execution status table.

## Task decomposition
### 2.1 — Custom MCP Server
- [ ] Create a separate TypeScript package for the MCP server using `@modelcontextprotocol/server` and `zod/v4` as specified in the PDF.
- [ ] Define each tool with an explicit name, description, `inputSchema`, and `outputSchema`; register it with `server.registerTool(...)`.
- [ ] For Sprint 3, implement a read-only `check_env_leaks` tool to scan for hardcoded secrets, `.env` files missing from `.gitignore`, and exposed API keys.
- [ ] For Sprint 3, implement `audit_wcag_buttons` to find interactive controls that are non-semantic or lack appropriate ARIA attributes.
- [ ] Return structured MCP results; expected errors such as missing files or invalid schemas should return `isError: true` with an explanation instead of terminating the process.
- [ ] Choose a transport: for stdio, write only JSON-RPC to stdout and send logs to stderr; for Streamable HTTP, bind to `127.0.0.1` and reject invalid Origins with HTTP 403.
- [ ] Add fixtures with intentional defects to demonstrate detection of a secret and an inaccessible control.

### 2.2 — Agent loop and browser QA
- [ ] Create a ToolLoopAgent using the selected SDK (AI SDK or Google GenAI) and connect it to the MCP tools.
- [ ] Set the required limit `stopWhen: isStepCount(20)` and make it visible in configuration.
- [ ] Require `toolApproval` for every tool that changes state or files; do not silently approve mutating actions.
- [ ] Connect Playwright MCP to retrieve accessibility snapshots and verify UI flows.
- [ ] Connect Chrome DevTools MCP where available to capture LCP/INP, network/CORS, and console errors.
- [ ] Limit self-healing to proposing targeted patches; a developer must review and approve a diff before it is applied.
- [ ] Record run results, step counts, tool calls, and errors for review.

## Dependencies and order
Define tool schemas and transport first; verify the MCP server independently; then connect the agent loop, approval gates, and browser MCP tools. Sprint 3 QA tools should run against the existing repository/feed.

## Completion criteria
- An MCP host can read deterministic schemas and receive structured outputs.
- Defect fixtures are detected with `isError: true` or the corresponding audit finding, and the server remains available.
- Stdio stdout contains no logs; if HTTP is used, Origin is restricted and the listener binds to localhost.
- The agent stops within the step limit; no files change without explicit approval.
- Playwright snapshots and WCAG checks run against the target feed; DevTools metrics are captured when configured.

## Independent website extension

- Frontend: `Exercise02/web`. Backend: `Exercise02/api`.
- Run both: `npm run dev:ex02` from the repository root.
- MongoDB database: `lab06_exercise02`. Live persistence awaits owner credentials.
- Implementation is built and the local browser flow was exercised. See `REPORT.md` for evidence and credential-dependent limits.
