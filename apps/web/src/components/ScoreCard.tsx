import type { RegionScore } from '@geobiz/domain';

/**
 * Kartu skor (CMP-08, FR-D03, FR-D09). Komponen ini hanya dirender saat status analisis
 * `SCORED`; di luar itu tidak dirender sama sekali, bukan disembunyikan dengan CSS.
 */
export function ScoreCard({
  score,
  regionName,
  methodLabel,
}: {
  score: RegionScore;
  regionName: string;
  methodLabel: string;
}) {
  return (
    <article className="score-card">
      <p className="score-region">{regionName}</p>
      <p className="score-value">
        {score.score}
        <span className="score-max">/100</span>
      </p>
      <p className="score-category">Kategori: {score.category}</p>
      <p className="score-rank">Peringkat: {score.rank}</p>
      <p className="score-method">Metode: {methodLabel}</p>
      <p className="score-disclaimer">
        Skor adalah alat penyaringan awal berdasarkan data publik yang tersedia. Skor bukan
        prediksi omzet, keuntungan, atau keberhasilan usaha. Lakukan survei lapangan sebelum
        mengambil keputusan.
      </p>
    </article>
  );
}
