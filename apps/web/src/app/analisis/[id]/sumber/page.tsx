import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDay, formatUnit } from '../../../../lib/format';
import { AUDIT_LABEL, REASON_TEXT } from '../../../../lib/reason-text';
import { getAnalysis } from '../../../../lib/store';

export const metadata: Metadata = { title: 'Sumber dan kualitas data' };
export const dynamic = 'force-dynamic';

/**
 * Sumber dan kualitas data (SCR-05, FR-C06): tabel dataset yang dipakai beserta versi,
 * periode, tanggal, status audit, batasan, lisensi, dan ringkasan kelengkapan per indikator.
 */
export default async function AnalysisSourcesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const entry = getAnalysis(id);
  if (!entry) notFound();
  const { result } = entry;

  return (
    <>
      <h1>Sumber dan kualitas data</h1>
      <p className="muted">
        Untuk analisis{' '}
        <Link href={`/analisis/${id}`}>perbandingan {result.regions.length} wilayah</Link>. Semua
        angka pada halaman ini berasal dari satu hasil analisis yang sama.
      </p>

      <h2>Dataset yang dipakai</h2>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">Dataset, versi, periode, dan status audit</caption>
          <thead>
            <tr>
              <th scope="col">Dataset</th>
              <th scope="col">Penerbit</th>
              <th scope="col">Versi / periode</th>
              <th scope="col">Tanggal publikasi</th>
              <th scope="col">Tanggal diakses</th>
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
                <td>{d.referencePeriod}</td>
                <td>{d.publishedAt ? formatDay(d.publishedAt) : 'Tidak dicatat'}</td>
                <td>{formatDay(d.accessedAt)}</td>
                <td>
                  <span className={`pill ${d.auditStatus === 'ACCEPTED' ? '' : 'warn'}`}>
                    {AUDIT_LABEL[d.auditStatus] ?? d.auditStatus}
                  </span>
                </td>
                <td>
                  {d.license}
                  <br />
                  <small>{d.attribution}</small>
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

      <h2>Kelengkapan per indikator</h2>
      <p className="muted">
        Kelengkapan dihitung dari pembilang dan penyebut yang eksplisit: jumlah wilayah dengan data
        layak dibagi jumlah wilayah yang dibandingkan.
      </p>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">Kelengkapan data per indikator</caption>
          <thead>
            <tr>
              <th scope="col">Indikator</th>
              <th scope="col">Satuan</th>
              <th scope="col">Terisi</th>
              <th scope="col">Seharusnya</th>
              <th scope="col">Kelengkapan</th>
              <th scope="col">Lolos keterbandingan</th>
            </tr>
          </thead>
          <tbody>
            {result.indicators.map((ind) => {
              const cmp = result.comparability.find((c) => c.indicatorId === ind.id);
              const numerator = cmp?.completeness.numerator ?? 0;
              const denominator = cmp?.completeness.denominator ?? 0;
              const ratio = denominator > 0 ? Math.round((numerator / denominator) * 100) : 0;
              return (
                <tr key={ind.id}>
                  <th scope="row">{ind.nameId}</th>
                  <td>{formatUnit(ind.unit)}</td>
                  <td>{numerator}</td>
                  <td>{denominator}</td>
                  <td>{ratio}%</td>
                  <td>{cmp?.comparable ? 'Ya' : 'Tidak'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>Indikator yang dikeluarkan</h2>
      {result.comparability.filter((c) => !c.comparable).length === 0 ? (
        <p className="muted">Semua indikator lolos pemeriksaan keterbandingan.</p>
      ) : (
        <ul>
          {result.comparability
            .filter((c) => !c.comparable)
            .map((c) => (
              <li key={c.indicatorId}>
                <strong>{result.indicators.find((i) => i.id === c.indicatorId)?.nameId}</strong>:{' '}
                {c.reasons.map((r) => REASON_TEXT[r].text).join(' ')}
              </li>
            ))}
        </ul>
      )}

      <p>
        <Link className="btn secondary" href={`/analisis/${id}`}>
          Kembali ke hasil
        </Link>
      </p>
    </>
  );
}
