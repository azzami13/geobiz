import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DEMO_GEOJSON } from '@geobiz/data-access';
import { AiExplanation } from '../../../components/AiExplanation';
import { EligibilityBanner } from '../../../components/EligibilityBanner';
import { ExportMenu } from '../../../components/ExportMenu';
import { FactorList } from '../../../components/FactorList';
import { ResultsExplorer } from '../../../components/ResultsExplorer';
import { SaveProspect } from '../../../components/SaveProspect';
import { currentUser } from '../../../lib/auth';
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

  const user = await currentUser();
  const { result } = entry;
  const exploratory = mode === 'semua';
  const allIds = result.indicators.map((i) => i.id);
  const shownIds = exploratory ? allIds : result.standardIndicatorIds;
  const excluded = result.comparability.filter((c) => !c.comparable);
  const title = `Perbandingan ${result.regions.length} wilayah`;

  return (
    <>
      <h1>{title}</h1>
      <p className="muted">
        Skenario kafe dan restoran, dibuat {formatDate(entry.createdAt)}. Wilayah:{' '}
        {result.regions.map((r) => r.name).join(', ')}.
      </p>

      <EligibilityBanner result={result} analysisId={id} />

      <div className="toolbar">
        <div className="seg" role="group" aria-label="Mode tampilan">
          <Link href={`/analisis/${id}`} aria-current={!exploratory}>
            Hanya yang sebanding
          </Link>
          <Link href={`/analisis/${id}?mode=semua`} aria-current={exploratory}>
            Semua data
          </Link>
        </div>
        <ExportMenu analysisId={id} />
      </div>

      <ResultsExplorer result={result} geojson={DEMO_GEOJSON} indicatorIds={shownIds} />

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
      <FactorList result={result} />

      <h2>Penjelasan hasil</h2>
      <AiExplanation analysisId={id} />

      <h2 id="sumber">Sumber data</h2>
      <p className="muted">
        Rincian tiap dataset beserta periode, status audit, dan lisensinya ada di{' '}
        <Link href={`/analisis/${id}/sumber`}>halaman sumber dan kualitas data</Link>.
      </p>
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

      <h2>Simpan hasil</h2>
      <SaveProspect
        analysisId={id}
        signedIn={Boolean(user)}
        defaultTitle={result.regions.map((r) => r.name).join(' vs ')}
      />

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
