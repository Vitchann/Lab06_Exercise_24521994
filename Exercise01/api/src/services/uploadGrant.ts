import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { mediaSigningSecret } from '../config.js';

const ClaimsSchema = z.object({ uid: z.string().min(1), publicId: z.string().min(1), mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']), size: z.number().int().positive().max(5 * 1024 * 1024), expiresAt: z.number().int() });
export type UploadGrantClaims = z.infer<typeof ClaimsSchema>;

function sign(value: string, secret: string | undefined): string {
  if (!secret) throw new Error('Upload grant signing is not configured.');
  return createHmac('sha256', secret).update(value).digest('base64url');
}

export function createUploadGrant(input: Omit<UploadGrantClaims, 'expiresAt'>, nowSeconds = Math.floor(Date.now() / 1000), secret = mediaSigningSecret): string {
  const payload = ClaimsSchema.parse({ ...input, expiresAt: nowSeconds + 120 });
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${encoded}.${sign(encoded, secret)}`;
}

export function verifyUploadGrant(token: string, expected: { uid: string; publicId: string }, nowSeconds = Math.floor(Date.now() / 1000), secret = mediaSigningSecret): UploadGrantClaims | null {
  const [encoded, signature, extra] = token.split('.');
  if (!encoded || !signature || extra) return null;
  let expectedSignature: string;
  try { expectedSignature = sign(encoded, secret); } catch { return null; }
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) return null;
  try {
    const claims = ClaimsSchema.parse(JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')));
    if (claims.expiresAt <= nowSeconds || claims.uid !== expected.uid || claims.publicId !== expected.publicId) return null;
    return claims;
  } catch { return null; }
}
