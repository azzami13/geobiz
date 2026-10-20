import type { AnalysisResult } from '@geobiz/domain';
import { REASON_TEXT } from '../lib/reason-text';

/**
 * Menyatakan apakah skor tersedia. Skor dan peringkat tidak dirender di mana pun
 * kecuali status SCORED (FR-D03); sisanya hanya menjelaskan alasan.
 */
export function EligibilityBanner({ result }: { result: AnalysisResult }) {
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
    </section>
  );
}
