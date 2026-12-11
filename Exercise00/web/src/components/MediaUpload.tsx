import { useId, useState } from 'react';
import { auth } from '../lib/firebase';
import { createPost } from '../lib/api';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';
const MEDIA_API_BASE = import.meta.env.VITE_MEDIA_API_BASE_URL ?? API_BASE;

type Props = { onCreated: (id: string) => void };

export function MediaUpload({ onCreated }: Props) {
  const fileId = useId();
  const captionId = useId();
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function upload(file: File, caption: string) {
    if (!ALLOWED_TYPES.has(file.type) || file.size > MAX_BYTES) {
      setMessage('Choose a JPEG, PNG, or WebP image up to 5 MB.'); return;
    }
    const user = auth?.currentUser;
    if (!user) { setMessage('Sign in with a configured Firebase project to publish. Demo mode is read-only.'); return; }
    setBusy(true); setProgress(0); setMessage('');
    try {
      const token = await user.getIdToken();
      const signResponse = await fetch(`${MEDIA_API_BASE}/api/v2/media/sign`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ mimeType: file.type, size: file.size }),
      });
      if (!signResponse.ok) throw new Error(signResponse.status === 401 ? 'Please sign in again.' : 'Upload authorization failed.');
      const signed = await signResponse.json() as { signature: string; timestamp: number; folder: string; publicId: string; cloudName: string; apiKey: string; uploadGrant: string };
      const secureUrl = await new Promise<string>((resolve, reject) => {
        const body = new FormData();
        body.append('file', file); body.append('api_key', signed.apiKey); body.append('timestamp', String(signed.timestamp));
        body.append('folder', signed.folder); body.append('public_id', signed.publicId); body.append('signature', signed.signature); body.append('overwrite', 'false');
        const request = new XMLHttpRequest();
        request.open('POST', `https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/image/upload`);
        request.upload.onprogress = (event) => { if (event.lengthComputable) setProgress(Math.round(event.loaded / event.total * 100)); };
        request.onload = () => {
          if (request.status < 200 || request.status >= 300) { reject(new Error('Cloudinary rejected the image.')); return; }
          try { const result: unknown = JSON.parse(request.responseText); if (typeof result === 'object' && result !== null && 'secure_url' in result && typeof result.secure_url === 'string') resolve(result.secure_url); else reject(new Error('Cloudinary returned an invalid response.')); }
          catch { reject(new Error('Cloudinary returned an invalid response.')); }
        };
        request.onerror = () => reject(new Error('Network error while uploading.'));
        request.send(body);
      });
      const saved = await createPost({ caption, mediaUrl: secureUrl, publicId: `${signed.folder}/${signed.publicId}`, uploadGrant: signed.uploadGrant }, token);
      onCreated(saved._id); setMessage('Evidence added to the feed.');
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Upload failed. Please try again.'); }
    finally { setBusy(false); }
  }

  return <form className="upload-form" onSubmit={(event) => {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    const file = data.get('file'); const caption = String(data.get('caption') ?? '').trim();
    if (!(file instanceof File) || file.size === 0 || caption.length < 8) { setMessage('Add a caption of at least 8 characters and choose an image.'); return; }
    void upload(file, caption);
  }}>
    <div className="form-grid"><div className="field-stack"><label htmlFor={captionId}>What does this show?</label><textarea id={captionId} name="caption" placeholder="Add context, a timestamp, or a source note…" minLength={8} maxLength={500} required /></div>
      <div className="file-field"><label htmlFor={fileId} className="file-picker"><span className="upload-icon">＋</span><span><strong>Add visual evidence</strong><small>JPG, PNG or WebP · up to 5 MB</small></span><input id={fileId} name="file" type="file" accept="image/jpeg,image/png,image/webp" required disabled={busy} /></label></div></div>
    {busy && <div className="progress-wrap" aria-live="polite"><div className="progress-label"><span>Uploading securely to Cloudinary</span><span>{progress}%</span></div><progress value={progress} max="100" /></div>}
    <div className="upload-footer"><p className={message.includes('failed') || message.includes('Choose') || message.includes('Sign in') ? 'form-error' : 'form-hint'} role="status">{message || 'Submissions are linked to your verified account.'}</p><button className="primary-button" type="submit" disabled={busy}>Publish evidence <span>↗</span></button></div>
  </form>;
}
