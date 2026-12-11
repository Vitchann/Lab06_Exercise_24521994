import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { auditAccessibleControls, scanEnvironmentLeaks } from './audits.js';

let workspace = '';
afterEach(async () => { if (workspace) await rm(workspace, { recursive: true, force: true }); workspace = ''; });

describe('workspace audits', () => {
  it('reports unignored env files and redacts credential values', async () => {
    workspace = await mkdtemp(path.join(os.tmpdir(), 'lab06-audit-'));
    await writeFile(path.join(workspace, '.gitignore'), 'node_modules/\n');
    const secretValue = ['super_secret_value_', '123456789'].join('');
    const envAssignment = ['PRIVATE_ACCESS_TOKEN=', secretValue].join('');
    await writeFile(path.join(workspace, '.env'), `${envAssignment}\n`);
    await mkdir(path.join(workspace, 'apps'));
    await writeFile(path.join(workspace, 'apps', 'source.ts'), 'const token = "public source text";\n');
    const findings = await scanEnvironmentLeaks(workspace);
    expect(findings.map((finding) => finding.rule)).toContain('env-file-not-ignored');
    expect(findings.some((finding) => finding.rule === 'secret-assignment')).toBe(true);
    expect(JSON.stringify(findings)).not.toContain(secretValue);
  });
  it('rejects traversal outside the configured workspace', async () => {
    workspace = await mkdtemp(path.join(os.tmpdir(), 'lab06-audit-'));
    await expect(scanEnvironmentLeaks(workspace, '../')).rejects.toThrow('outside the configured workspace');
  });
  it('finds clickable divs and unnamed buttons', async () => {
    workspace = await mkdtemp(path.join(os.tmpdir(), 'lab06-audit-'));
    await mkdir(path.join(workspace, 'Exercise00', 'web', 'src'), { recursive: true });
    await writeFile(path.join(workspace, 'Exercise00', 'web', 'src', 'sample.tsx'), '<div onClick={go}>bad</div>\n<button aria-pressed={false}></button>\n');
    const findings = await auditAccessibleControls(workspace);
    expect(findings.map((finding) => finding.rule)).toEqual(expect.arrayContaining(['interactive-div', 'button-name']));
  });
});
