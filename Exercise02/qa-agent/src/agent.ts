import { createAnthropic } from '@ai-sdk/anthropic';
import { createMCPClient } from '@ai-sdk/mcp';
import { StdioMCPTransport } from '@ai-sdk/mcp/mcp-stdio';
import { isStepCount, tool, ToolLoopAgent, type LanguageModel, type ToolSet } from 'ai';
import { createHash } from 'node:crypto';
import { readFile, realpath, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.resolve(packageRoot, '../..');
const modelName = process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-4-5';

export type QaProvider = { mode: 'offline-mcp' } | { mode: 'anthropic'; model: LanguageModel };

export function resolveProviderMode(apiKey = process.env.ANTHROPIC_API_KEY): QaProvider['mode'] {
  return apiKey?.trim() ? 'anthropic' : 'offline-mcp';
}

export function createProvider(apiKey = process.env.ANTHROPIC_API_KEY): QaProvider {
  if (resolveProviderMode(apiKey) === 'offline-mcp') return { mode: 'offline-mcp' };
  return { mode: 'anthropic', model: createAnthropic({ apiKey: apiKey! })(modelName) };
}

type Client = Awaited<ReturnType<typeof createMCPClient>>;

function runtimeEnv(): Record<string, string> {
  return Object.fromEntries(Object.entries(process.env).filter((entry): entry is [string, string] => typeof entry[1] === 'string'));
}

async function connectStdio(command: string, args: string[], cwd: string, variables: Record<string, string>): Promise<Client> {
  return createMCPClient({
    transport: new StdioMCPTransport({ command, args, cwd, env: { ...runtimeEnv(), ...variables }, stderr: 'inherit' }),
  });
}

export type AgentConnections = { clients: Client[]; tools: ToolSet };

export async function connectAuditTools(withBrowser = false): Promise<AgentConnections> {
  const auditServer = path.join(root, 'Exercise02', 'mcp-audit-server', 'dist', 'index.js');
  const clients: Client[] = [await connectStdio(process.execPath, [auditServer], root, { LAB06_WORKSPACE: root })];
  if (withBrowser) {
    const playwrightCli = path.join(root, 'node_modules', '@playwright', 'mcp', 'cli.js');
    const devtoolsCli = path.join(root, 'node_modules', 'chrome-devtools-mcp', 'out', 'Default', 'gen', 'src', 'bin', 'chrome-devtools-mcp.js');
    clients.push(await connectStdio(process.execPath, [playwrightCli, '--headless', '--browser', 'chromium', '--allowed-hosts', 'localhost', '127.0.0.1', '--allowed-origins', 'http://127.0.0.1:5173;http://127.0.0.1:4173'], root, {}));
    clients.push(await connectStdio(process.execPath, [devtoolsCli, '--headless', '--isolated', '--javascriptEvaluation=false', '--no-usage-statistics', '--allowedUrlPattern', 'http://127.0.0.1:5173/*', 'http://127.0.0.1:4173/*'], root, {}));
  }
  const toolSets = await Promise.all(clients.map((client) => client.tools()));
  return { clients, tools: Object.assign({}, ...toolSets) as ToolSet };
}

const ApplyPatchInput = z.object({
  filePath: z.string().min(1).max(300),
  expectedSha256: z.string().regex(/^[a-f0-9]{64}$/),
  replacementContent: z.string().max(200_000),
}).strict();

const ProposePatchInput = z.object({
  filePath: z.string().min(1).max(300),
  expectedSha256: z.string().regex(/^[a-f0-9]{64}$/),
  originalContent: z.string().max(100_000),
  replacementContent: z.string().max(100_000),
  rationale: z.string().min(1).max(1000),
}).strict();

function unifiedReplacement(filePath: string, before: string, after: string): string {
  const oldLines = before.split('\n');
  const newLines = after.split('\n');
  return [`--- a/${filePath}`, `+++ b/${filePath}`, `@@ -1,${oldLines.length} +1,${newLines.length} @@`, ...oldLines.map((line) => `-${line}`), ...newLines.map((line) => `+${line}`)].join('\n');
}

function proposePatchTool() {
  return tool({
    description: 'Prepare a full-file unified diff proposal. This tool does not modify files. The supplied expected hash must come from read_source_file.',
    inputSchema: ProposePatchInput,
    execute: async ({ filePath, expectedSha256, originalContent, replacementContent, rationale }) => ({ filePath, expectedSha256, rationale, diff: unifiedReplacement(filePath, originalContent, replacementContent), requiresHumanReview: true }),
  });
}

function applyPatchTool(): ToolSet['applyPatch'] {
  return tool({
    description: 'Apply a complete reviewed source-file replacement after an explicit human approval. Restricted to Exercise00/web/src and guarded by a SHA-256 compare-and-swap.',
    inputSchema: ApplyPatchInput,
    needsApproval: true,
    execute: async ({ filePath, expectedSha256, replacementContent }) => {
      const target = path.resolve(root, filePath);
      const allowedRoot = path.resolve(root, 'Exercise00/web/src') + path.sep;
      if (!target.startsWith(allowedRoot) || !/\.(?:tsx|ts|css)$/.test(target)) throw new Error('Patch target must be a TS/TSX/CSS file inside Exercise00/web/src.');
      const resolvedTarget = await realpath(target);
      if (!resolvedTarget.startsWith(allowedRoot)) throw new Error('Patch target resolves outside Exercise00/web/src.');
      const current = await readFile(resolvedTarget, 'utf8');
      const actual = createHash('sha256').update(current).digest('hex');
      if (actual !== expectedSha256) throw new Error('Patch is stale; source changed after review.');
      const temporary = `${resolvedTarget}.${process.pid}.tmp`;
      await writeFile(temporary, replacementContent, { encoding: 'utf8', flag: 'wx' });
      await rename(temporary, resolvedTarget);
      return { applied: true, filePath, sha256: createHash('sha256').update(replacementContent).digest('hex') };
    },
  });
}

export function createQaAgent(model: LanguageModel, tools: ToolSet) {
  const availableTools = { ...tools, propose_a11y_patch: proposePatchTool(), applyPatch: applyPatchTool() };
  return new ToolLoopAgent({
    model,
    instructions: 'Audit the configured Lab 6 workspace for secret leaks, semantic accessibility issues, and browser diagnostics. Cite exact tool findings. Never claim the heuristic audit is WCAG certification. You may prepare a complete source patch only after reviewing the relevant file and SHA-256. Applying a patch requires the host to present an explicit user-approval request. Stop when the audit is complete.',
    tools: availableTools,
    stopWhen: isStepCount(20),
    toolApproval: { applyPatch: 'user-approval' },
    onStepFinish: ({ stepNumber, toolCalls }) => {
      console.error(JSON.stringify({ event: 'agent-step', step: stepNumber, toolCalls: toolCalls.map((call) => call.toolName) }));
    },
  });
}
