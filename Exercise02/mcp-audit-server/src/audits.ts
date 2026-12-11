import { readdir, readFile, realpath } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const IGNORED_DIRS = new Set(['.git', 'node_modules', 'dist', 'coverage', '.next', '.vercel', '.npm-cache', '.playwright-browsers', '.cache', '.vscode', 'playwright-report', 'test-results']);
const CODE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.html', '.yml', '.yaml', '.md']);
const SECRET_PATTERNS: Array<{ name: string; pattern: RegExp }> = [
  { name: 'private-key', pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'aws-access-key', pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'github-token', pattern: /\bgh[pousr]_[A-Za-z0-9_]{24,}\b/ },
  { name: 'cloud-provider-secret', pattern: /\b(?:sk_live|rk_live)_[A-Za-z0-9]{16,}\b/ },
  { name: 'secret-assignment', pattern: /(?:api[_-]?secret|client[_-]?secret|private[_-]?key|access[_-]?token|password)\s*[:=]\s*['"]?([A-Za-z0-9_\-/+=]{20,})/i },
];

export type AuditFinding = { file: string; line: number; rule: string; message: string };

function inside(root: string, candidate: string): boolean {
  const relative = path.relative(root, candidate);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
}

async function resolveWorkspacePath(workspace: string, relativePath = '.'): Promise<{ root: string; target: string }> {
  const root = await realpath(workspace);
  const targetPath = path.resolve(root, relativePath);
  if (!inside(root, targetPath)) throw new Error('Requested directory is outside the configured workspace.');
  const target = await realpath(targetPath);
  if (!inside(root, target)) throw new Error('Resolved path is outside the configured workspace.');
  return { root, target };
}

async function collectFiles(root: string, base: string, output: string[] = []): Promise<string[]> {
  for (const entry of await readdir(base, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) await collectFiles(root, path.join(base, entry.name), output);
    } else if (entry.isFile() && (CODE_EXTENSIONS.has(path.extname(entry.name).toLowerCase()) || /^\.env(?:\..+)?$/.test(entry.name))) output.push(path.join(base, entry.name));
  }
  return output;
}

function envIsIgnored(relativePath: string, ignoreText: string): boolean {
  const name = path.basename(relativePath);
  const patterns = ignoreText.split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith('#'));
  if (name === '.env.example' || name.endsWith('.example') || name.endsWith('.sample')) return true;
  const ignored = patterns.some((pattern) => pattern === '.env' && name === '.env' || pattern === '.env.*' && name.startsWith('.env.'));
  const explicitlyUnignored = patterns.includes('!.env.example') && name === '.env.example';
  return ignored && !explicitlyUnignored;
}

export async function scanEnvironmentLeaks(workspace: string, directory = '.'): Promise<AuditFinding[]> {
  const { root, target } = await resolveWorkspacePath(workspace, directory);
  const files = await collectFiles(root, target);
  const ignoreText = await readFile(path.join(root, '.gitignore'), 'utf8').catch(() => '');
  const findings: AuditFinding[] = [];
  for (const file of files) {
    const relative = path.relative(root, file).split(path.sep).join('/');
    const basename = path.basename(file);
    if (/^\.env(?:\..+)?$/.test(basename) && basename !== '.env.example' && !envIsIgnored(relative, ignoreText)) {
      findings.push({ file: relative, line: 1, rule: 'env-file-not-ignored', message: 'Environment file is not covered by the repository ignore rules.' });
    }
    const content = await readFile(file, 'utf8').catch(() => '');
    const lines = content.split(/\r?\n/);
    lines.forEach((line, index) => {
      if (/\.herokuapp\.com/i.test(line)) findings.push({ file: relative, line: index + 1, rule: 'dead-heroku-endpoint', message: 'Legacy Heroku endpoint reference found.' });
      for (const item of SECRET_PATTERNS) {
        if (item.pattern.test(line) && !/(example|placeholder|your[_ -]?key|replace[_ -]?me|redacted|dummy)/i.test(line)) {
          findings.push({ file: relative, line: index + 1, rule: item.name, message: 'Potential hardcoded credential detected; value withheld.' });
          break;
        }
      }
    });
  }
  return findings;
}

export async function auditAccessibleControls(workspace: string, directory = 'Exercise00/web/src'): Promise<AuditFinding[]> {
  const { root, target } = await resolveWorkspacePath(workspace, directory);
  const files = (await collectFiles(root, target)).filter((file) => ['.tsx', '.jsx', '.html'].includes(path.extname(file).toLowerCase()));
  const findings: AuditFinding[] = [];
  for (const file of files) {
    const relative = path.relative(root, file).split(path.sep).join('/');
    const lines = (await readFile(file, 'utf8')).split(/\r?\n/);
    lines.forEach((line, index) => {
      if (/<div\b[^>]*\b(onClick|onKeyDown|role\s*=\s*['"]button['"])/i.test(line)) findings.push({ file: relative, line: index + 1, rule: 'interactive-div', message: 'Interactive div found; use a semantic button or link.' });
      for (const match of line.matchAll(/<button\b([^>]*)>(.*?)<\/button>/gi)) {
        const attributes = match[1] ?? '';
        const content = (match[2] ?? '').replace(/\{[^}]*\}/g, '').replace(/<[^>]+>/g, '').trim();
        const hasLabel = /\baria-label\s*=|\baria-labelledby\s*=|\btitle\s*=/.test(attributes) || content.length > 0;
        if (!hasLabel) findings.push({ file: relative, line: index + 1, rule: 'button-name', message: 'Button has no detectable accessible name.' });
        if (/aria-pressed=\{(?:true|false)|aria-pressed="(?:true|false)"/.test(attributes) && !/aria-label|aria-labelledby/.test(attributes) && !content) findings.push({ file: relative, line: index + 1, rule: 'toggle-name', message: 'Toggle button needs a discernible name.' });
      }
    });
  }
  return findings;
}

export function formatFindings(findings: AuditFinding[]): string {
  return findings.length ? `${findings.length} finding(s). Credential values are never included.` : 'No findings in the scanned scope.';
}

export async function readWorkspaceSource(workspace: string, relativePath: string): Promise<{ file: string; sha256: string; content: string }> {
  const { root, target } = await resolveWorkspacePath(workspace, relativePath);
  const relative = path.relative(root, target).split(path.sep).join('/');
  if (!relative.startsWith('Exercise00/web/src/') && !relative.startsWith('Exercise01/api/src/') && !relative.startsWith('Exercise02/')) throw new Error('Source reads are limited to Exercise source directories.');
  if (!CODE_EXTENSIONS.has(path.extname(target).toLowerCase()) || path.extname(target) === '.md') throw new Error('Only source and configuration files can be read.');
  const raw = await readFile(target, 'utf8');
  const content = raw.split(/\r?\n/).map((line) => SECRET_PATTERNS.reduce((safeLine, item) => safeLine.replace(item.pattern, '[REDACTED]'), line)).join('\n');
  return { file: relative, sha256: createHash('sha256').update(raw).digest('hex'), content: content.slice(0, 100_000) };
}
