import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { DEMO_GEOJSON } from '@geobiz/data-access';
import { ResultsExplorer } from '../../../components/ResultsExplorer';
import { ProspectControls } from '../../../components/ProspectControls';
import { ProspectNotes } from '../../../components/ProspectNotes';
import { currentUser } from '../../../lib/auth';
import { formatDate } from '../../../lib/format';
import { ownedProspect } from '../../../lib/prospects';
import { getAnalysis } from '../../../lib/store';

export const metadata: Metadata = { title: 'Detail prospek' };
export const dynamic = 'force-dynamic';

/**
 * Detail prospek (SCR-07, FR-G02/G03/G04/G06). Snapshot hasil analisis yang sama persis,
 * ditambah catatan, status, dan tombol analisis ulang.
 */
export default async function ProspectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) redirect(`/masuk?next=/prospek/${id}`);

  let prospect;
  try {
    prospect = ownedProspect(id, user.id);
  } catch {
    notFound();
  }

  const entry = getAnalysis(prospect.analysisId);
  if (!entry) {
    return (
      <>
        <h1>Hasil analisis tidak ditemukan</h1>
        <p>
          Analisis yang diprospek ini sudah tidak tersimpan. Versi ini menyimpan hasil di memori
          proses, jadi hasilnya hilang saat server dimulai ulang. Buat analisis baru untuk
          melanjutkan.
        </p>
        <p>
          <Link className="btn" href="/analisis/baru">
            Jalankan analisis baru
          </Link>
        </p>
      </>
    );
  }

  const { result } = entry;

  return (
    <>
      <h1>{prospect.title}</h1>
      <p className="muted">
        Disimpan {formatDate(prospect.createdAt)} | analisis dibuat {formatDate(entry.createdAt)}
      </p>

      <ProspectControls prospect={prospect} />

      {result.isDemo ? (
        <div className="warn-box" role="status">
          <p className="warn-title">Data contoh (DEMO)</p>
          <p>
            Snapshot ini memakai data contoh. Angka dan wilayahnya fiktif, bukan analisis bisnis.
          </p>
        </div>
      ) : null}

      <h2>Snapshot hasil</h2>
      <p className="muted">
        Tampilan ini dikunci pada hasil saat disimpan. Analisis ulang membuat analisis baru
        sehingga perbandingan sebelumnya tetap utuh.
      </p>
      <ResultsExplorer
        result={result}
        geojson={DEMO_GEOJSON}
        indicatorIds={result.standardIndicatorIds}
      />

      <h2>Catatan</h2>
      <ProspectNotes prospectId={prospect.id} initialNotes={prospect.notes} />

      <p>
        <a className="btn secondary" href={`/api/v1/analyses/${entry.id}/export.csv`}>
          Unduh CSV hasil ini
        </a>
      </p>
      <p>
        <Link className="btn secondary" href="/prospek">
          Kembali ke daftar prospek
        </Link>
      </p>
    </>
  );
}
