import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const workspace = path.resolve('.');
const serverFile = path.join(workspace, 'Exercise02', 'mcp-audit-server', 'dist', 'index.js');

describe('MCP stdio protocol integration', () => {
  it('exposes typed tools and structured, redacted audit results over JSON-RPC', async () => {
    const fixture = await mkdtemp(path.join(os.tmpdir(), 'lab06-mcp-'));
    const fixtureRoot = path.join(fixture, 'workspace');
    await mkdir(path.join(fixtureRoot, 'Exercise00', 'web', 'src'), { recursive: true });
    await writeFile(path.join(fixtureRoot, '.gitignore'), '.env\n.env.*\n!.env.example\n');
    await writeFile(path.join(fixtureRoot, 'Exercise00', 'web', 'src', 'Bad.tsx'), '<div onClick={action}>no</div>\n');
    execFileSync(process.execPath, [path.join(workspace, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', 'Exercise02/mcp-audit-server/tsconfig.build.json'], { cwd: workspace, stdio: 'pipe' });

    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [serverFile],
      cwd: workspace,
      env: { ...Object.fromEntries(Object.entries(process.env).filter((entry): entry is [string, string] => typeof entry[1] === 'string')), NODE_ENV: 'development', LAB06_WORKSPACE: fixtureRoot },
      stderr: 'pipe',
    });
    const client = new Client({ name: 'lab06-integration-test', version: '1.0.0' });
    try {
      await client.connect(transport);
      const { tools } = await client.listTools();
      expect(tools.map((tool) => tool.name)).toEqual(expect.arrayContaining(['check_env_leaks', 'audit_wcag_buttons', 'read_source_file']));
      const result = await client.callTool({ name: 'audit_wcag_buttons', arguments: { directory: 'Exercise00/web/src' } });
      expect(result.structuredContent).toMatchObject({ clean: false, count: 1 });
      expect(result.isError).toBeFalsy();
    } finally {
      await client.close();
      await rm(fixture, { recursive: true, force: true });
    }
  }, 20_000);
});
