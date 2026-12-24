'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export function ResetPasswordClient() {
  const searchParams = useSearchParams();
  const token = (searchParams.get('token') || '').trim();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const [isGoogleLinked, setIsGoogleLinked] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (password.length < 6) {
      setErr('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setErr('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!data?.ok) {
        setErr(data?.error || 'Could not reset password. Please try again.');
      } else {
        setIsGoogleLinked(Boolean(data.isGoogleLinked));
        setDone(true);
      }
    } catch {
      setErr('Network error. Please try again.');
    }
    setBusy(false);
  };

  if (!token) {
    return (
      <section className="pg">
        <div className="wrap">
          <div style={{ maxWidth: 460 }}>
            <h2>Reset link missing</h2>
            <p className="sub">
              This password reset link is incomplete or invalid. Please request a new reset link.
            </p>
            <div className="cta-row">
              <Link className="btn" href="/login?tab=forgot">
                Request new link
              </Link>
              <Link className="btn ghost" href="/login">
                Back to login
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="pg">
      <div className="wrap">
        <div style={{ maxWidth: 460 }}>
          <h2>{done ? 'Password updated' : 'Create new password'}</h2>
          {done ? (
            <>
              <p className="sub">
                Your password has been saved.{' '}
                {isGoogleLinked
                  ? 'You can now sign in using either your email and password or Google.'
                  : 'You can now sign in using your email and new password.'}
              </p>
              <div className="cta-row">
                <Link className="btn" href="/login">
                  Go to sign in
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="sub">
                Choose a new password (at least 6 characters). If your account uses Google sign-in, you will be able to log in with both methods after this.
              </p>
              <form className="authf" onSubmit={handleSubmit}>
                <label className="fld">
                  New password
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    maxLength={128}
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
                <label className="fld">
                  Confirm new password
                  <input
                    name="confirm"
                    type="password"
                    required
                    minLength={6}
                    maxLength={128}
                    autoComplete="new-password"
                    placeholder="Re-enter your new password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                  />
                </label>
                <button className="btn" type="submit" disabled={busy}>
                  {busy ? 'Saving…' : 'Save new password'}
                </button>
                {err && (
                  <p className="err" role="alert">
                    {err}
                  </p>
                )}
                <div className="forgot-row">
                  <Link className="forgot-link" href="/login?tab=forgot">
                    Need a new link?
                  </Link>
                  <Link className="forgot-link" href="/login">
                    Back to sign in
                  </Link>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
