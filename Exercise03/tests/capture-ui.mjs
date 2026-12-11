import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const processes = [];
const environments = { ...process.env, NODE_ENV: 'development', MONGODB_URI: '', VERIFICATION_WRITE_TOKEN: '', LAB06_WORKSPACE: root };
async function ready(url) {
  for (let attempt = 0; attempt < 80; attempt++) {
    try { if ((await fetch(url)).ok) return; } catch { /* Wait for the local process to bind. */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Local service did not become ready: ${url}`);
}
function launch(args, extraEnv = {}) {
  const child = spawn(process.execPath, args, { cwd: root, env: { ...environments, ...extraEnv }, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  child.stderr.on('data', (data) => process.stderr.write(data));
  processes.push(child);
}
let browser;
try {
  for (const [number, webPort, apiPort] of [['00', 5173, 4000], ['01', 5181, 4100], ['02', 5182, 4200], ['03', 5183, 4300]]) {
    const api = number === '02' ? 'Exercise02/api/dist/api/src/index.js' : `Exercise${number}/api/dist/index.js`;
    launch([api], { PORT: String(apiPort) });
    launch(['node_modules/vite/bin/vite.js', `Exercise${number}/web`, '--config', `Exercise${number}/web/vite.config.ts`, '--host', '127.0.0.1', '--port', String(webPort), '--strictPort']);
    await Promise.all([ready(`http://127.0.0.1:${apiPort}/api/health`), ready(`http://127.0.0.1:${webPort}/`)]);
    await mkdir(path.join(root, `Exercise${number}/screenshots`), { recursive: true });
  }
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto('http://127.0.0.1:5173/');
  await page.getByRole('article').first().waitFor();
  await page.screenshot({ path: path.join(root, 'Exercise00/screenshots/evidence-feed.png'), fullPage: true });
  await page.getByRole('button', { name: /^Sign in/ }).click();
  await page.getByRole('dialog', { name: 'Welcome back' }).waitFor();
  await page.screenshot({ path: path.join(root, 'Exercise00/screenshots/sign-in-dialog.png') });
  await page.goto('http://127.0.0.1:5181/');
  await page.getByRole('article').first().waitFor();
  await page.screenshot({ path: path.join(root, 'Exercise01/screenshots/media-api-dashboard.png'), fullPage: true });
  await page.goto('http://127.0.0.1:5182/');
  await page.getByRole('button', { name: 'Run workspace audit' }).click();
  await page.locator('.results').waitFor({ timeout: 20000 });
  await page.screenshot({ path: path.join(root, 'Exercise02/screenshots/qa-workbench.png'), fullPage: true });
  await page.goto('http://127.0.0.1:5183/');
  await page.getByText('No saved verification records.').waitFor();
  await page.getByLabel('Check performed').fill('Local browser review');
  await page.screenshot({ path: path.join(root, 'Exercise03/screenshots/verification-dashboard.png'), fullPage: true });
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await mobile.goto('http://127.0.0.1:5173/');
  await mobile.getByRole('article').first().waitFor();
  await mobile.screenshot({ path: path.join(root, 'Exercise00/screenshots/feed-mobile.png'), fullPage: true });
  console.log('Verified and captured all four websites. Each screenshot is a separate UI capture.');
} finally {
  await browser?.close();
  for (const child of processes) child.kill();
}
