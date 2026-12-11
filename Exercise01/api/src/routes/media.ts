import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod';
import { createUploadGrant } from '../services/uploadGrant.js';
import { cloudinaryConfigured, env } from '../config.js';
import { verifyFirebaseToken, type AuthenticatedRequest } from '../middleware/auth.js';

if (cloudinaryConfigured) cloudinary.config({ cloud_name: env.CLOUDINARY_CLOUD_NAME!, api_key: env.CLOUDINARY_API_KEY!, api_secret: env.CLOUDINARY_API_SECRET!, secure: true });

const SignSchema = z.object({
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  size: z.number().int().positive().max(5 * 1024 * 1024),
}).strict();

export const mediaRouter = Router();
mediaRouter.post('/sign', verifyFirebaseToken, async (req: AuthenticatedRequest, res) => {
  if (!cloudinaryConfigured) { res.status(503).json({ error: 'Cloudinary is not configured.' }); return; }
  const parsed = SignSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'Invalid upload request.', details: parsed.error.flatten() }); return; }
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `evidence/${req.user!.uid}`;
  const publicId = randomUUID();
  const signature = cloudinary.utils.api_sign_request({ folder, public_id: publicId, timestamp, overwrite: false }, env.CLOUDINARY_API_SECRET!);
  const uploadGrant = createUploadGrant({ uid: req.user!.uid, publicId: `${folder}/${publicId}`, mimeType: parsed.data.mimeType, size: parsed.data.size });
  res.json({ signature, timestamp, folder, publicId, apiKey: env.CLOUDINARY_API_KEY, cloudName: env.CLOUDINARY_CLOUD_NAME, uploadGrant, grantExpiresIn: 120, signatureExpiresIn: 3600 });
});

export async function verifyUploadedAsset(uid: string, publicId: string, mediaUrl: string, expectedSize: number): Promise<{ secureUrl: string; bytes: number; format: string } | null> {
  if (!cloudinaryConfigured || !publicId.startsWith(`evidence/${uid}/`) || publicId.length > 255) return null;
  let requestedUrl: URL;
  try { requestedUrl = new URL(mediaUrl); } catch { return null; }
  if (requestedUrl.protocol !== 'https:' || requestedUrl.hostname !== 'res.cloudinary.com' || requestedUrl.hostname !== `res.cloudinary.com`) return null;
  if (requestedUrl.search || requestedUrl.hash || !requestedUrl.pathname.includes(`/${encodeURIComponent(env.CLOUDINARY_CLOUD_NAME!)}/image/upload/`)) return null;
  try {
    const asset = await cloudinary.api.resource(publicId, { resource_type: 'image' }) as { secure_url: string; bytes: number; format: string; public_id: string; resource_type: string };
    if (asset.public_id !== publicId || asset.resource_type !== 'image' || asset.bytes > 5 * 1024 * 1024 || !['jpg', 'jpeg', 'png', 'webp'].includes(asset.format.toLowerCase())) return null;
    if (asset.bytes !== expectedSize) return null;
    if (requestedUrl.href !== new URL(asset.secure_url).href) return null;
    return { secureUrl: asset.secure_url, bytes: asset.bytes, format: asset.format };
  } catch { return null; }
}
