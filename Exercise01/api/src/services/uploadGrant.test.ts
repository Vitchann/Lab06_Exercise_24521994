import { describe, expect, it } from 'vitest';
import { createUploadGrant, verifyUploadGrant } from './uploadGrant.js';

const testOnlyKey = 'unit-test-only-hmac-key-not-a-service-credential';
const claim = { uid: 'user-1', publicId: 'evidence/user-1/file-1', mimeType: 'image/png' as const, size: 2048 };

describe('short-lived upload grants', () => {
  it('binds the 120-second grant to one user, object, MIME type, and byte size', () => {
    const grant = createUploadGrant(claim, 100, testOnlyKey);
    expect(verifyUploadGrant(grant, { uid: claim.uid, publicId: claim.publicId }, 219, testOnlyKey)?.size).toBe(2048);
    expect(verifyUploadGrant(grant, { uid: 'other-user', publicId: claim.publicId }, 150, testOnlyKey)).toBeNull();
    expect(verifyUploadGrant(grant, { uid: claim.uid, publicId: 'other-file' }, 150, testOnlyKey)).toBeNull();
  });
  it('rejects expired or modified grants', () => {
    const grant = createUploadGrant(claim, 100, testOnlyKey);
    expect(verifyUploadGrant(grant, { uid: claim.uid, publicId: claim.publicId }, 220, testOnlyKey)).toBeNull();
    expect(verifyUploadGrant(`${grant}x`, { uid: claim.uid, publicId: claim.publicId }, 150, testOnlyKey)).toBeNull();
  });
});
