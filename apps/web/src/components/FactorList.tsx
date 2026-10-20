import type { AnalysisResult } from '@geobiz/domain';

/**
 * Daftar faktor (CMP-09, FR-D06): faktor pendukung, faktor pembatas, dan informasi yang
 * belum tersedia. Semuanya berasal dari aturan metode, bukan dari tebakan.
 */
export function FactorList({ result }: { result: AnalysisResult }) {
  const factors = result.factors;
  const nameOf = (regionCode: string) =>
    result.regions.find((r) => r.code === regionCode)?.name ?? regionCode;
  const indicatorOf = (id: string) => result.indicators.find((i) => i.id === id)?.nameId ?? id;

  if (!factors) {
    return (
      <p className="muted">
        Faktor belum disusun. Faktor hanya bisa dibuat dari aturan metode penilaian yang sudah
        aktif, dan metode itu belum disetujui. Angka di tabel tetap bisa dibaca sebagai bahan
        awal.
      </p>
    );
  }

  return (
    <div className="factor-grid">
      <section>
        <h3>Faktor pendukung</h3>
        {factors.supporting.length === 0 ? (
          <p className="muted small">Tidak ada indikator yang standout compared pada wilayah ini.</p>
        ) : (
          <ul>
            {factors.supporting.map((f, i) => (
              <li key={`${f.regionCode}-${f.indicatorId}-${i}`}>
                <strong>{nameOf(f.regionCode)}</strong>: {indicatorOf(f.indicatorId)}{' '}
                {f.value ?? 'tidak tersedia'} {f.unit}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h3>Faktor pembatas</h3>
        {factors.limiting.length === 0 ? (
          <p className="muted small">Tidak ada indikator yang dinilai rendah pada wilayah ini.</p>
        ) : (
          <ul>
            {factors.limiting.map((f, i) => (
              <li key={`${f.regionCode}-${f.indicatorId}-${i}`}>
                <strong>{nameOf(f.regionCode)}</strong>: {indicatorOf(f.indicatorId)}{' '}
                {f.value ?? 'tidak tersedia'} {f.unit}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h3>Informasi belum tersedia</h3>
        {factors.missing.length === 0 ? (
          <p className="muted small">Semua indikator punya data.</p>
        ) : (
          <ul>
            {factors.missing.map((f, i) => (
              <li key={`${f.regionCode}-${f.indicatorId}-${i}`}>
                <strong>{nameOf(f.regionCode)}</strong>: {indicatorOf(f.indicatorId)}{' '}
                {f.note ? `(${f.note})` : ''}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
