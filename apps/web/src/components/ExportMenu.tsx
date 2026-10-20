'use client';

import { useState } from 'react';

/**
 * Menu ekspor (CMP-13, FR-F01/F02). PDF dan CSV dibuat dari Analysis yang sama, jadi
 * angkanya sama dengan dashboard. Bila PDF gagal, pesan galat menawarkan CSV (ERR-501).
 */
export function ExportMenu({ analysisId }: { analysisId: string }) {
  const [busy, setBusy] = useState<'pdf' | 'csv' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const unduh = async (jenis: 'pdf' | 'csv') => {
    setBusy(jenis);
    setError(null);
    try {
      const res = await fetch(`/api/v1/analyses/${analysisId}/export.${jenis}`);
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
        throw new Error(body?.error?.message ?? 'Berkas gagal dibuat.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `geobiz-analisis-${analysisId.slice(0, 8)}.${jenis}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Berkas gagal dibuat.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="export-menu">
      <span className="export-label">Ekspor</span>
      <button
        type="button"
        className="btn secondary"
        disabled={busy !== null}
        onClick={() => unduh('pdf')}
      >
        {busy === 'pdf' ? 'Menyusun PDF...' : 'Unduh PDF'}
      </button>
      <button
        type="button"
        className="btn secondary"
        disabled={busy !== null}
        onClick={() => unduh('csv')}
      >
        {busy === 'csv' ? 'Menyusun CSV...' : 'Unduh CSV'}
      </button>
      {error ? (
        <p className="error-msg" role="alert">
          {error}{' '}
          <button type="button" className="link-btn" onClick={() => unduh('csv')}>
            Unduh CSV saja
          </button>
        </p>
      ) : null}
    </div>
  );
}
