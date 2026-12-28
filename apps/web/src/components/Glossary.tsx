import type { ReactNode } from 'react';

/**
 * Tooltip istilah (CMP-15, NFR-U02). Istilah teknis punya penjelasan singkat yang
 * muncul saat hover maupun saat difokuskan, jadi bisa diakses keyboard.
 */
const TERMS: Record<string, string> = {
  'periode referensi':
    'Tahun atau periode data yang digambarkan angka itu. Bukan tanggal file diunduh.',
  keterbandingan:
    'Syarat agar dua wilayah bisa dibandingkan: definisi, satuan, periode, dan tingkat sama.',
  kelengkapan:
    'Porsi wilayah yang punya data layak, dihitung dari pembilang dan penyebut yang eksplisit.',
  'status audit':
    'Hasil pemeriksaan kualitas sebuah sumber data: diterima, bersyarat, perlu perbaikan, atau ditolak.',
  'nilai nol':
    'Angka nol yang sah karena sumber mencatat tidak ada. Bukan sama dengan data hilang.',
  'data hilang': 'Sumber tidak memuat angka. Tidak pernah dianggap nol.',
  kedaluwarsa:
    'Data sudah melewati batas kesegaran untuk indikator tersebut, jadi tidak masuk penilaian.',
};

export function GlossaryTerm({
  term,
  children,
}: {
  term: keyof typeof TERMS | string;
  children?: ReactNode;
}) {
  const explanation = TERMS[term];
  if (!explanation) return <>{children ?? term}</>;
  return (
    <span className="glossary" tabIndex={0}>
      <abbr title={explanation}>{children ?? term}</abbr>
      <span className="glossary-tip" role="tooltip">
        {explanation}
      </span>
    </span>
  );
}
