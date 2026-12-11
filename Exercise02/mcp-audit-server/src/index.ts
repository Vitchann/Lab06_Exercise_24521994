import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditAccessibleControls, formatFindings, readWorkspaceSource, scanEnvironmentLeaks } from './audits.js';

const workspace = process.env.LAB06_WORKSPACE ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../');
const FindingSchema = z.object({ file: z.string(), line: z.number().int().positive(), rule: z.string(), message: z.string() });
const AuditOutputSchema = z.object({ clean: z.boolean(), count: z.number().int().nonnegative(), findings: z.array(FindingSchema), summary: z.string() });
const RelativeDirectorySchema = z.object({ directory: z.string().default('.') }).strict();

export function createAuditServer() {
  const server = new McpServer({ name: 'lab06-webdev-audit', version: '1.0.0' });
  server.registerTool('check_env_leaks', {
    description: 'Read-only scan of the configured project workspace for exposed credentials, unignored .env files, and retired Heroku URLs. Secret values are never returned.',
    inputSchema: RelativeDirectorySchema,
    outputSchema: AuditOutputSchema,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  }, async ({ directory }) => {
    try {
      const findings = await scanEnvironmentLeaks(workspace, directory);
      const output = { clean: findings.length === 0, count: findings.length, findings, summary: formatFindings(findings) };
      return { content: [{ type: 'text' as const, text: JSON.stringify(output) }], structuredContent: output };
    } catch (error) {
      return { isError: true, content: [{ type: 'text' as const, text: error instanceof Error ? error.message : 'Audit failed.' }] };
    }
  });
  server.registerTool('audit_wcag_buttons', {
    description: 'Read-only static audit of TSX/JSX/HTML source for clickable divs and controls without detectable accessible names. This is a heuristic, not a WCAG certification.',
    inputSchema: RelativeDirectorySchema,
    outputSchema: AuditOutputSchema,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  }, async ({ directory }) => {
    try {
      const findings = await auditAccessibleControls(workspace, directory === '.' ? 'Exercise00/web/src' : directory);
      const output = { clean: findings.length === 0, count: findings.length, findings, summary: formatFindings(findings) };
      return { content: [{ type: 'text' as const, text: JSON.stringify(output) }], structuredContent: output };
    } catch (error) {
      return { isError: true, content: [{ type: 'text' as const, text: error instanceof Error ? error.message : 'Audit failed.' }] };
    }
  });
  server.registerTool('read_source_file', {
    description: 'Read a project source file for code review. Paths are confined to application/package source folders; detected credential literals are redacted. Returns the original SHA-256 for stale-patch checks.',
    inputSchema: z.object({ filePath: z.string().min(1).max(300) }).strict(),
    outputSchema: z.object({ file: z.string(), sha256: z.string(), content: z.string() }),
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  }, async ({ filePath }) => {
    try {
      const output = await readWorkspaceSource(workspace, filePath);
      return { content: [{ type: 'text' as const, text: JSON.stringify(output) }], structuredContent: output };
    } catch (error) {
      return { isError: true, content: [{ type: 'text' as const, text: error instanceof Error ? error.message : 'Source read failed.' }] };
    }
  });
  return server;
}

if (process.env.NODE_ENV !== 'test') {
  const server = createAuditServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`Lab 6 MCP audit server ready (workspace: ${workspace}).`);
}
