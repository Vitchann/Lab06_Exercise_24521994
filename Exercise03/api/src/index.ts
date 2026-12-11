import 'dotenv/config';
import express, { type ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8kb' }));
type VerificationRecord = { exercise: string; check: string; result: string; createdAt: Date };
const schema = new mongoose.Schema<VerificationRecord>({ exercise: { type: String, required: true, enum: ['00', '01', '02', '03'] }, check: { type: String, required: true, maxlength: 120 }, result: { type: String, required: true, enum: ['passed', 'blocked', 'needs-review'] }, createdAt: { type: Date, default: Date.now } }, { collection: 'exercise03_verifications' });
schema.index({ createdAt: -1 });
const Verification = (mongoose.models.Exercise03Verification as mongoose.Model<VerificationRecord> | undefined) ?? mongoose.model<VerificationRecord>('Exercise03Verification', schema);
const input = z.object({ exercise: z.enum(['00', '01', '02', '03']), check: z.string().trim().min(3).max(120), result: z.enum(['passed', 'blocked', 'needs-review']) }).strict();
let connection: Promise<typeof mongoose> | undefined;
async function connect() {
  connection ??= mongoose.connect(process.env.MONGODB_URI!, { dbName: 'lab06_exercise03', serverSelectionTimeoutMS: 8000 }).catch((error: unknown) => { connection = undefined; throw error; });
  await connection;
}
app.get('/api/health', (_req, res) => res.json({ exercise: '03', status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'not-connected' }));
app.get('/api/summary', (_req, res) => res.json({ checks: ['TypeScript', 'ESLint', 'Vitest', 'Playwright', 'Production build'].map((name) => ({ name, status: 'configured' })), database: mongoose.connection.readyState === 1 ? 'connected' : 'demo', audit: 'See root AI_FAILURE_AUDIT.md' }));
app.get('/api/verification', async (_req, res) => {
  if (!process.env.MONGODB_URI) { res.json({ demo: true, records: [] }); return; }
  await connect();
  res.json({ demo: false, records: await Verification.find().sort({ createdAt: -1 }).limit(50).lean() });
});
app.post('/api/verification', async (req, res) => {
  if (!process.env.VERIFICATION_WRITE_TOKEN || req.get('authorization') !== `Bearer ${process.env.VERIFICATION_WRITE_TOKEN}`) { res.status(401).json({ error: 'A valid operator token is required.' }); return; }
  const parsed = input.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'Invalid verification record.' }); return; }
  if (!process.env.MONGODB_URI) { res.status(503).json({ error: 'Configure MongoDB before saving records.' }); return; }
  await connect();
  res.status(201).json(await Verification.create(parsed.data));
});
const errors: ErrorRequestHandler = (_error, _req, res, _next) => { void _next; res.status(500).json({ error: 'Verification service unavailable. Check server configuration.' }); };
app.use(errors);
if (process.env.NODE_ENV !== 'test') app.listen(Number(process.env.PORT ?? 4300), '127.0.0.1', () => console.info('Exercise 03 API ready.'));
