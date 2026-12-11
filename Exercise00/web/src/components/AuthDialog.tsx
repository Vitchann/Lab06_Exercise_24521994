import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { z } from 'zod';
import { auth } from '../lib/firebase';

const CredentialsSchema = z.object({ email: z.string().email(), password: z.string().min(8) });

type Props = { open: boolean; onClose: () => void };

export function AuthDialog({ open, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const parsed = CredentialsSchema.safeParse({ email: formData.get('email'), password: formData.get('password') });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check your details.'); return; }
    if (!auth) { setError('Firebase is not configured. Demo mode is read-only.'); return; }
    try {
      if (registering) await createUserWithEmailAndPassword(auth, parsed.data.email, parsed.data.password);
      else await signInWithEmailAndPassword(auth, parsed.data.email, parsed.data.password);
      setError('');
      onClose();
    } catch { setError('Authentication failed. Check your credentials and try again.'); }
  }

  return <dialog ref={dialogRef} className="auth-dialog" aria-labelledby="auth-title" onClose={onClose}>
    <form onSubmit={(event) => void submit(event)}>
      <div className="dialog-head"><div><p className="eyebrow">YOUR ACCOUNT</p><h2 id="auth-title">{registering ? 'Create account' : 'Welcome back'}</h2></div><button className="icon-button" type="button" aria-label="Close sign in" onClick={onClose}>×</button></div>
      <label htmlFor={emailId}>Email address</label><input id={emailId} name="email" type="email" autoComplete="email" required />
      <label htmlFor={passwordId}>Password</label><input id={passwordId} name="password" type="password" autoComplete={registering ? 'new-password' : 'current-password'} minLength={8} required />
      {error && <p className="form-error" id={errorId} role="alert">{error}</p>}
      <button className="primary-button full-button" type="submit">{registering ? 'Create account' : 'Sign in'} <span>↗</span></button>
      <p className="auth-switch">{registering ? 'Already have an account?' : 'New to the feed?'} <button className="text-button" type="button" onClick={() => { setRegistering(!registering); setError(''); }}>{registering ? 'Sign in' : 'Register'}</button></p>
    </form>
  </dialog>;
}
