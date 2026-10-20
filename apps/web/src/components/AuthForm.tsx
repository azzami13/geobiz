'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

/**
 * Formulir masuk dan daftar (SCR-10). Pesan galat tidak membocorkan apakah email
 * terdaftar (SRS 4.8).
 */
export function AuthForm({ mode, next }: { mode: 'login' | 'register'; next: string }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/auth?mode=${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'register' ? { name, email, password } : { email, password }),
      });
      const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
      if (!res.ok) {
        throw new Error(body?.error?.message ?? 'Gagal masuk. Coba lagi.');
      }
      router.push(next.startsWith('/') ? next : '/prospek');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk. Coba lagi.');
      setBusy(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={submit}>
      {mode === 'register' ? (
        <div className="field">
          <label htmlFor="nama">Nama tampilan</label>
          <input
            id="nama"
            type="text"
            value={name}
            maxLength={80}
            required
            onChange={(e) => setName(e.target.value)}
          />
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          maxLength={160}
          required
          autoComplete="email"
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="sandi">Kata sandi</label>
        <input
          id="sandi"
          type="password"
          value={password}
          minLength={8}
          maxLength={200}
          required
          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          onChange={(e) => setPassword(e.target.value)}
        />
        <p className="muted small">Minimal 8 karakter.</p>
      </div>
      {error ? (
        <p className="error-msg" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn" disabled={busy}>
        {busy ? 'Memproses...' : mode === 'register' ? 'Daftar' : 'Masuk'}
      </button>
    </form>
  );
}
