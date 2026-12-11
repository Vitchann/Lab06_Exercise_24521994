import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { env } from './config.js';
import { connectDatabase } from './db.js';
import { mediaRouter } from './routes/media.js';
import { postsRouter } from './routes/posts.js';

export const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: env.WEB_ORIGIN.split(',').map((origin) => origin.trim()), methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json({ limit: '32kb' }));
app.get('/api/health', async (_req, res) => {
  let database: 'connected' | 'not-configured' | 'disconnected' = 'not-configured';
  if (process.env.MONGODB_URI) {
    try { await connectDatabase(); database = 'connected'; } catch { database = 'disconnected'; }
  }
  res.status(database === 'disconnected' ? 503 : 200).json({ status: database === 'disconnected' ? 'degraded' : 'ok', database, timestamp: new Date().toISOString() });
});
app.use('/api/v2/media', mediaRouter);
app.use('/api/v2/posts', postsRouter);
app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));

const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  void _next;
  if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) { res.status(409).json({ error: 'This media asset has already been posted.' }); return; }
  if (error instanceof ZodError) { res.status(400).json({ error: 'Invalid request.', details: error.flatten() }); return; }
  console.error('Unhandled request error:', error instanceof Error ? error.message : 'unknown error');
  res.status(500).json({ error: 'An unexpected server error occurred.' });
};
app.use(errorHandler);

export async function startServer(): Promise<void> {
  if (env.MONGODB_URI) {
    try { await connectDatabase(); console.info('MongoDB connected.'); }
    catch (error) { console.error('MongoDB unavailable at startup:', error instanceof Error ? error.message : 'unknown error'); }
  }
  app.listen(env.PORT, '127.0.0.1', () => console.info(`Lab 6 API listening on http://127.0.0.1:${env.PORT} (MongoDB: ${mongoose.connection.readyState === 1 ? 'connected' : 'demo/offline'})`));
}
