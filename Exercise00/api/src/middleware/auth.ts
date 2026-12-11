import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import type { NextFunction, Request, Response } from 'express';
import { env, firebaseConfigured } from '../config.js';

if (firebaseConfigured && getApps().length === 0) {
  initializeApp({ credential: cert({
    projectId: env.FIREBASE_PROJECT_ID!, clientEmail: env.FIREBASE_CLIENT_EMAIL!,
    privateKey: env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, '\n'),
  }) });
}

export type AuthenticatedRequest = Request & { user?: { uid: string; email?: string } };

export async function verifyFirebaseToken(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const header = req.header('authorization');
  const token = header?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) { res.status(401).json({ error: 'A Firebase Bearer ID token is required.' }); return; }
  if (!firebaseConfigured) { res.status(503).json({ error: 'Authentication is not configured.' }); return; }
  try {
    const decoded = await getAuth().verifyIdToken(token, true);
    req.user = { uid: decoded.uid, ...(decoded.email ? { email: decoded.email } : {}) };
    next();
  } catch { res.status(401).json({ error: 'The Firebase ID token is invalid or expired.' }); }
}
