import { Router } from 'express';
import { z } from 'zod';
import { connectDatabase } from '../db.js';
import { Post } from '../models/Post.js';
import { verifyFirebaseToken, type AuthenticatedRequest } from '../middleware/auth.js';
import { publishPost } from '../services/pusher.js';
import { verifyUploadedAsset } from './media.js';
import { verifyUploadGrant } from '../services/uploadGrant.js';

const CreatePostSchema = z.object({
  caption: z.string().trim().min(8).max(500),
  publicId: z.string().min(1).max(255),
  mediaUrl: z.string().url().max(2048),
  uploadGrant: z.string().min(1).max(2048),
}).strict();

const samplePosts = [
  { _id: 'demo-1', authorUid: 'demo-user-1', username: 'maya.chen', caption: 'Timestamped match footage from the 62nd minute. The original clip is preserved with the source link.', mediaUrl: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80', createdAt: '2026-12-10T15:42:00.000Z' },
  { _id: 'demo-2', authorUid: 'demo-user-2', username: 'fieldnotes', caption: 'Community timeline cross-check: two independent recordings show the same sequence of events.', mediaUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80', createdAt: '2026-12-10T14:18:00.000Z' },
];

export const postsRouter = Router();
postsRouter.get('/', async (_req, res) => {
  if (!process.env.MONGODB_URI) { res.setHeader('X-Demo-Mode', 'true'); res.json(samplePosts); return; }
  await connectDatabase();
  const posts = await Post.find().sort({ createdAt: -1 }).limit(50).lean();
  res.json(posts.map((post) => ({ ...post, _id: String(post._id), createdAt: post.createdAt.toISOString() })));
});

postsRouter.post('/', verifyFirebaseToken, async (req: AuthenticatedRequest, res) => {
  const parsed = CreatePostSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'Invalid post payload.', details: parsed.error.flatten() }); return; }
  if (!process.env.MONGODB_URI) { res.status(503).json({ error: 'Post persistence is not configured. Add MongoDB credentials.' }); return; }
  const grant = verifyUploadGrant(parsed.data.uploadGrant, { uid: req.user!.uid, publicId: parsed.data.publicId });
  if (!grant) { res.status(401).json({ error: 'Upload authorization expired or does not match this account.' }); return; }
  const asset = await verifyUploadedAsset(req.user!.uid, parsed.data.publicId, parsed.data.mediaUrl, grant.size);
  if (!asset) { res.status(400).json({ error: 'The uploaded media could not be verified for this account.' }); return; }
  await connectDatabase();
  const username = req.user!.email?.split('@')[0] || 'community-member';
  const post = await Post.create({ authorUid: req.user!.uid, username, caption: parsed.data.caption, mediaUrl: asset.secureUrl, mediaPublicId: parsed.data.publicId });
  const result = { _id: String(post._id), authorUid: post.authorUid, username: post.username, caption: post.caption, mediaUrl: post.mediaUrl, createdAt: post.createdAt.toISOString() };
  await publishPost(result).catch((error: unknown) => console.error('Pusher publish failed:', error instanceof Error ? error.message : 'unknown error'));
  res.status(201).json(result);
});
