# Project Rules — Exercise 2

These rules apply to Exercises 2.1–2.2 and the Sprint 3 QA tools.

## MCP contract
- Use the v2 MCP package named in the PDF (`@modelcontextprotocol/server`) with `zod/v4`; do not use legacy v1 tool definitions.
- Every tool must declare a description, input schema, and output schema, and be registered explicitly.
- Validate inputs and outputs at runtime; return structured results and MCP error content with `isError: true` for expected failures.
- Tools are read-only by default; do not write files, run destructive commands, merge, or deploy.

## Transport and sensitive data
- Stdio: reserve stdout for JSON-RPC; send logs, debugging, and diagnostics to stderr only.
- Streamable HTTP: bind to `127.0.0.1`, validate against an Origin allowlist, and return HTTP 403 for invalid Origins.
- Secret scanners must not print secret values in outputs or logs; report the path, finding type, and a redacted value only when needed.
- Do not send secrets or unrelated full file contents to a model or tool.

## Agent loop and code changes
- Every autonomous loop must have a clear stop condition; Exercise 2.2 is limited to 20 steps (`isStepCount(20)`).
- File changes require explicit user approval; the agent may prepare a proposal or diff before approval.
- Browser QA findings must cite concrete snapshot/DOM evidence; do not claim WCAG compliance based only on model inference.
- Connect Playwright/DevTools MCP only to configured origins and environments; do not browse unrelated sites.

## Implementation
- Keep the server package separate from the web app; do not bundle server-only dependencies into browser code.
- Document required SDKs, transports, and runtimes in the README; provide sample configuration without secrets.
