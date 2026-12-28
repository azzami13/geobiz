import type { AnalysisResult } from '@geobiz/domain';
import Link from 'next/link';
import { REASON_TEXT } from '../lib/reason-text';

/**
 * Menyatakan apakah skor tersedia (CMP-06, FR-D04). Skor dan peringkat tidak dirender
 * di mana pun kecuali status SCORED; sisanya hanya menjelaskan alasan dan langkah
 * perbaikan (AC-D02, AC-D03).
 */
export function EligibilityBanner({
  result,
  analysisId,
}: {
  result: AnalysisResult;
  analysisId?: string;
}) {
  const { status, eligibility } = result;
  const className =
    status === 'SCORED' ? 'scored' : status === 'COMPARED_ONLY' ? 'compared' : 'cannot';
  const title =
    status === 'SCORED'
      ? 'Skor tersedia'
      : status === 'COMPARED_ONLY'
        ? 'Dapat dibandingkan, belum dinilai'
        : 'Tidak dapat dinilai';
  const picked = result.regions.map((r) => r.code).join(',');

  return (
    <section className={`banner ${className}`} aria-labelledby="banner-judul">
      <div className="banner-summary">
        <h2 id="banner-judul">{title}</h2>
        {status === 'COMPARED_ONLY' ? (
          <p>Data wilayah yang dipilih sebanding, tetapi skor belum ditampilkan.</p>
        ) : status === 'CANNOT_ASSESS' ? (
          <p>Skor dan peringkat tidak ditampilkan agar tidak menyesatkan.</p>
        ) : null}
        {status !== 'SCORED' ? (
          <div className="banner-actions">
            <Link className="btn small-btn" href={`/analisis/baru?pilih=${picked}`}>
              Ganti wilayah
            </Link>
            <Link className="btn secondary small-btn" href="/analisis/baru">
              Ganti tingkat geografis
            </Link>
            <Link
              className="btn secondary small-btn"
              href={analysisId ? `/analisis/${analysisId}/sumber` : '/data'}
            >
              Lihat sumber data
            </Link>
          </div>
        ) : null}
      </div>
      {eligibility.reasons.length > 0 ? (
        <ul className="banner-reasons" aria-label="Alasan">
          {eligibility.reasons.map((code) => (
            <li key={code}>
              <strong>{REASON_TEXT[code].text}</strong>
              <span>{REASON_TEXT[code].action}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
