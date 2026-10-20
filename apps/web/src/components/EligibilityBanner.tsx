import type { AnalysisResult } from '@geobiz/domain';
import Link from 'next/link';
import { REASON_TEXT } from '../lib/reason-text';

/**
 * Menyatakan apakah skor tersedia (CMP-06, FR-D04). Skor dan peringkat tidak dirender
 * di mana pun kecuali status SCORED; sisanya hanya menjelaskan alasan dan langkah
 * perbaikan (AC-D02, AC-D03).
 */
export function EligibilityBanner({ result, analysisId }: { result: AnalysisResult; analysisId?: string }) {
  const { status, eligibility } = result;
  const className =
    status === 'SCORED' ? 'scored' : status === 'COMPARED_ONLY' ? 'compared' : 'cannot';
  const title =
    status === 'SCORED'
      ? 'Skor tersedia'
      : status === 'COMPARED_ONLY'
        ? 'Dapat dibandingkan, belum dinilai'
        : 'Tidak dapat dinilai';

  return (
    <section className={`banner ${className}`} aria-labelledby="banner-judul">
      <h2 id="banner-judul">{title}</h2>
      {status === 'COMPARED_ONLY' ? (
        <p>Data wilayah yang dipilih sebanding. Skor belum ditampilkan karena:</p>
      ) : status === 'CANNOT_ASSESS' ? (
        <p>Skor dan peringkat tidak ditampilkan agar tidak menyesatkan. Alasannya:</p>
      ) : null}
      {eligibility.reasons.length > 0 ? (
        <ul>
          {eligibility.reasons.map((code) => (
            <li key={code}>
              {REASON_TEXT[code].text} <span className="muted">{REASON_TEXT[code].action}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {status !== 'SCORED' ? (
        <div className="banner-actions">
          <Link className="btn secondary" href="/analisis/baru">
            Ganti wilayah
          </Link>
          <Link className="btn secondary" href="/analisis/baru">
            Ganti tingkat geografis
          </Link>
          {analysisId ? (
            <Link className="btn secondary" href={`/analisis/${analysisId}/sumber`}>
              Lihat sumber data
            </Link>
          ) : (
            <Link className="btn secondary" href="/data">
              Lihat sumber data
            </Link>
          )}
        </div>
      ) : null}
    </section>
  );
}
