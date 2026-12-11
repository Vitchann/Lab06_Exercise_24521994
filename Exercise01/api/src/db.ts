import mongoose from 'mongoose';
import { env } from './config.js';

let connection: Promise<typeof mongoose> | undefined;

export async function connectDatabase(): Promise<boolean> {
  if (!env.MONGODB_URI) return false;
  connection ??= mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 8000, dbName: 'lab06_exercise01' });
  try { await connection; return true; }
  catch (error) { connection = undefined; throw error; }
}
