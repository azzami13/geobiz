import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ComparisonTable } from '../../../components/ComparisonTable';
import { EligibilityBanner } from '../../../components/EligibilityBanner';
import { formatDate } from '../../../lib/format';
import { AUDIT_LABEL, REASON_TEXT } from '../../../lib/reason-text';
import { getAnalysis } from '../../../lib/store';

export const metadata: Metadata = { title: 'Hasil analisis' };
export const dynamic = 'force-dynamic';

export default async function AnalysisPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const { id } = await params;
  const { mode } = await searchParams;
  const entry = getAnalysis(id);
  if (!entry) notFound();

  const { result } = entry;
  const exploratory = mode === 'semua';
  const allIds = result.indicators.map((i) => i.id);
  const shownIds = exploratory ? allIds : result.standardIndicatorIds;
  const excluded = result.comparability.filter((c) => !c.comparable);

  return (
    <>
      <h1>Perbandingan {result.regions.length} wilayah</h1>
      <p className="muted">
        Skenario kafe dan restoran, dibuat {formatDate(entry.createdAt)}. Wilayah:{' '}
        {result.regions.map((r) => r.name).join(', ')}.
      </p>

      <EligibilityBanner result={result} />

      <div
        style={{
          display: 'flex',
          gap: '1rem',
          alignItems: 'center',
          flexWrap: 'wrap',
          margin: '1.5rem 0 0.75rem',
        }}
      >
        <div className="seg" role="group" aria-label="Mode tampilan">
          <Link href={`/analisis/${id}`} aria-current={!exploratory}>
            Hanya yang sebanding
          </Link>
          <Link href={`/analisis/${id}?mode=semua`} aria-current={exploratory}>
            Semua data
          </Link>
        </div>
        <a className="btn secondary" href={`/api/v1/analyses/${id}/export.csv`}>
          Unduh CSV
        </a>
      </div>

      <ComparisonTable result={result} indicatorIds={shownIds} />

      {!exploratory && excluded.length > 0 ? (
        <>
          <h2>Indikator yang tidak ditampilkan</h2>
          <p>
            Indikator berikut tidak lolos pemeriksaan keterbandingan. Lihat semuanya dengan mode
            semua data.
          </p>
          <ul>
            {excluded.map((c) => (
              <li key={c.indicatorId}>
                <strong>{result.indicators.find((i) => i.id === c.indicatorId)?.nameId}</strong>:{' '}
                {c.reasons.map((r) => REASON_TEXT[r].text).join(' ')}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <h2>Faktor pendukung dan pembatas</h2>
      <p className="muted">
        {result.status === 'SCORED'
          ? 'Faktor mengikuti aturan metode penilaian.'
          : 'Belum tersedia karena skor belum dihitung. Faktor hanya disusun dari aturan metode yang sudah aktif, bukan dari tebakan.'}
      </p>
      {result.missingInfo.length > 0 ? (
        <>
          <h3>Informasi yang belum tersedia</h3>
          <ul>
            {result.missingInfo.map((m) => (
              <li key={`${m.regionCode}-${m.indicatorId}`}>
                {result.regions.find((r) => r.code === m.regionCode)?.name}:{' '}
                {result.indicators.find((i) => i.id === m.indicatorId)?.nameId}
                {m.note ? ` (${m.note})` : ''}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <h2 id="sumber">Sumber data</h2>
      <div className="table-wrap sources">
        <table>
          <caption className="sr-only">Daftar sumber data yang dipakai</caption>
          <thead>
            <tr>
              <th scope="col">Dataset</th>
              <th scope="col">Penerbit</th>
              <th scope="col">Periode</th>
              <th scope="col">Status audit</th>
              <th scope="col">Lisensi dan batasan</th>
            </tr>
          </thead>
          <tbody>
            {result.datasets.map((d) => (
              <tr key={d.code}>
                <th scope="row">
                  {d.title}
                  <br />
                  <small>{d.code}</small>
                </th>
                <td>{d.publisher}</td>
                <td>
                  {d.referencePeriod}
                  <br />
                  <small>Diakses {d.accessedAt}</small>
                </td>
                <td>
                  <span className={`pill ${d.auditStatus === 'ACCEPTED' ? '' : 'warn'}`}>
                    {AUDIT_LABEL[d.auditStatus] ?? d.auditStatus}
                  </span>
                </td>
                <td>
                  {d.license}
                  {d.limitations ? (
                    <>
                      <br />
                      <small>{d.limitations}</small>
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Catatan penting</h2>
      <p>
        Skor, bila nanti tersedia, hanyalah alat penyaringan awal berdasarkan data publik. Skor
        bukan prediksi omzet, keuntungan, atau keberhasilan usaha. Lakukan survei lapangan sebelum
        mengambil keputusan.
      </p>
      <p className="muted small">
        Sidik masukan: {result.inputHash}. Hasil dengan masukan dan metode yang sama selalu identik.
      </p>
    </>
  );
}
