# Security Audit

## Dependency review

Checked with `npm audit --omit=dev` on 2026-12-11. npm reports two critical vulnerabilities in the MongoDB Node.js driver nested under Mongoose 8, with three related GHSA advisories: GHSA-qmhq-mh7j-xr7c, GHSA-77w5-j825-v4qm, and GHSA-c5cf-gf4q-92vj. npm reports no compatible fix for the locked Mongoose 8 dependency tree.

The lab explicitly requires Mongoose 8. `npm audit fix --force` proposes a Mongoose 9 upgrade, which would violate that requirement, so it was not applied. Treat production deployment as blocked until a compatible patched driver release is available and verified, or the course requirement is updated. Do not suppress this audit result.

## Application controls reviewed

- Client configuration uses public `VITE_*` values; server credentials are read only by the API.
- Upload signing requires Firebase authentication, Zod validation, MIME allowlisting, and a 5 MB limit. Persistence verifies stored Cloudinary resource metadata and ownership.
- MCP file tools restrict access to the workspace and redact detected secret patterns. QA file mutation is approval-gated and patch application checks the approved content hash.
- Production deployment and live external-service verification have not been performed because credentials were not provided.

## Verification

- `npm audit --omit=dev` — two critical findings, MongoDB driver transitively required by Mongoose 8; no compatible fix reported.
