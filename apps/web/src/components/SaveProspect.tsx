'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

/**
 * Simpan analisis sebagai prospek (CMP-14, FLOW-04). Pengunjung diarahkan ke halaman
 * masuk dengan konteks analisis, lalu kembali ke hasil yang sama.
 */
export function SaveProspect({
  analysisId,
  signedIn,
  defaultTitle,
}: {
  analysisId: string;
  signedIn: boolean;
  defaultTitle: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(defaultTitle);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (!signedIn) {
    return (
      <div className="save-prospect">
        <p className="muted">
          Simpan hasil ini sebagai prospek supaya bisa dibuka lagi nanti dan diberi catatan.
        </p>
        <a className="btn secondary" href={`/masuk?next=/analisis/${analysisId}`}>
          Masuk untuk menyimpan
        </a>
      </div>
    );
  }

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/prospects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysisId, title }),
      });
      const body = (await res.json()) as { prospect?: { id: string }; error?: { message: string } };
      if (!res.ok || !body.prospect) {
        setError(body.error?.message ?? 'Prospek gagal disimpan.');
        return;
      }
      setDone(true);
      router.push(`/prospek/${body.prospect.id}`);
    } catch {
      setError('Tidak dapat terhubung ke server. Coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return <p className="muted">Prospek tersimpan.</p>;
  }

  return (
    <div className="save-prospect">
      <div className="field">
        <label htmlFor="judul-prospek">Judul prospek</label>
        <input
          id="judul-prospek"
          type="text"
          value={title}
          maxLength={120}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      {error ? (
        <p className="error-msg" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        className="btn secondary"
        disabled={busy || title.trim().length === 0}
        onClick={submit}
      >
        {busy ? 'Menyimpan...' : 'Simpan sebagai prospek'}
      </button>
    </div>
  );
}
