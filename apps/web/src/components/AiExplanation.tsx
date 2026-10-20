'use client';

import type { Explanation } from '@geobiz/contracts';
import { useEffect, useState } from 'react';
import { StateView } from './StateView';

/**
 * Penjelasan hasil (CMP-10, FR-E05/E08). Teks explanation selalu terpisah dari angka
 * kanonis dan diberi label; tab Umum dan Teknis merujuk angka yang sama.
 */
export function AiExplanation({ analysisId }: { analysisId: string }) {
  const [data, setData] = useState<Explanation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const [tab, setTab] = useState<'general' | 'technical'>('general');

  useEffect(() => {
    let aktif = true;
    fetch(`/api/v1/analyses/${analysisId}/explanation`, { method: 'POST' })
      .then(async (res) => {
        const body = (await res.json()) as Explanation & { error?: { message: string } };
        if (!res.ok) throw new Error(body.error?.message ?? 'Penjelasan gagal dibuat.');
        if (aktif) setData(body);
      })
      .catch((e: Error) => {
        if (aktif) setError(e.message);
      })
      .finally(() => {
        if (aktif) setBusy(false);
      });
    return () => {
      aktif = false;
    };
  }, [analysisId]);

  if (busy) {
    return (
      <StateView
        kind="loading"
        title="Menyusun penjelasan..."
        description="Penjelasan disusun dari hasil perhitungan di atas. Angka kanonis tidak berubah."
      />
    );
  }
  if (error || !data) {
    return (
      <StateView
        kind="error"
        title="Penjelasan belum dapat ditampilkan."
        description={
          error ??
          'Penjelasan gagal dibuat. Hasil analisis dan tabel perbandingan tetap dapat dibaca seperti biasa.'
        }
      />
    );
  }

  return (
    <div className="ai-explanation">
      <p className="ai-label">{data.label}</p>
      <div className="seg" role="tablist" aria-label="Tingkat penjelasan">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'general'}
          aria-current={tab === 'general'}
          onClick={() => setTab('general')}
        >
          Umum
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'technical'}
          aria-current={tab === 'technical'}
          onClick={() => setTab('technical')}
        >
          Teknis
        </button>
      </div>
      <div role="tabpanel" className="ai-body">
        {tab === 'general' ? (
          <p>{data.general}</p>
        ) : (
          <pre className="ai-technical">{data.technical}</pre>
        )}
      </div>
      {data.fallback ? (
        <p className="muted small">
          Provider AI tidak dipakai. Analisis inti tidak bergantung pada penjelasan, jadi hasilnya
          tetap utuh.
        </p>
      ) : null}
    </div>
  );
}
