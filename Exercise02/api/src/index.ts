import 'dotenv/config';
import express, { type ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { auditAccessibleControls, scanEnvironmentLeaks } from '../../mcp-audit-server/src/audits.js';

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin && !['http://127.0.0.1:5182', 'http://localhost:5182'].includes(origin)) { res.status(403).json({ error: 'Workspace audits are restricted to the local dashboard.' }); return; }
  next();
});
type AuditRunRecord = { secretFindings: number; accessibilityFindings: number; createdAt: Date };
const auditRunSchema = new mongoose.Schema<AuditRunRecord>({ secretFindings: { type: Number, required: true }, accessibilityFindings: { type: Number, required: true }, createdAt: { type: Date, default: Date.now } }, { collection: 'exercise02_audit_runs' });
auditRunSchema.index({ createdAt: -1 });
const AuditRun = (mongoose.models.Exercise02AuditRun as mongoose.Model<AuditRunRecord> | undefined) ?? mongoose.model<AuditRunRecord>('Exercise02AuditRun', auditRunSchema);
let connection: Promise<typeof mongoose> | undefined;
async function connect() {
  connection ??= mongoose.connect(process.env.MONGODB_URI!, { dbName: 'lab06_exercise02', serverSelectionTimeoutMS: 8000 }).catch((error: unknown) => { connection = undefined; throw error; });
  await connection;
}
const apiDirectory = path.dirname(fileURLToPath(import.meta.url));
const workspaceCandidates = [path.resolve(apiDirectory, '../../../'), path.resolve(apiDirectory, '../../../../'), process.cwd(), path.resolve(process.cwd(), '../..')];
const workspace = path.resolve(process.env.LAB06_WORKSPACE?.trim() || workspaceCandidates.find((candidate) => existsSync(path.join(candidate, 'Exercise00', 'web', 'src'))) || process.cwd());
app.get('/api/health', (_req, res) => res.json({ exercise: '02', status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'demo' }));
app.get('/api/audits', async (_req, res) => {
  if (!process.env.MONGODB_URI) { res.json({ demo: true, records: [] }); return; }
  await connect();
  res.json({ demo: false, records: await AuditRun.find().sort({ createdAt: -1 }).limit(50).lean() });
});
app.post('/api/audits/run', async (_req, res) => {
  const [secrets, accessibility] = await Promise.all([scanEnvironmentLeaks(workspace), auditAccessibleControls(workspace)]);
  const result = { workspace: path.basename(workspace), secretFindings: secrets, accessibilityFindings: accessibility, persisted: false };
  if (process.env.MONGODB_URI) {
    await connect();
    await AuditRun.create({ secretFindings: secrets.length, accessibilityFindings: accessibility.length });
    result.persisted = true;
  }
  res.json(result);
});
const errors: ErrorRequestHandler = (_error, _req, res, _next) => { void _next; res.status(500).json({ error: 'Audit service unavailable. Check server configuration.' }); };
app.use(errors);
if (process.env.NODE_ENV !== 'test') app.listen(Number(process.env.PORT ?? 4200), '127.0.0.1', () => console.info(`Exercise 02 API listening on ${process.env.PORT ?? 4200}`));
