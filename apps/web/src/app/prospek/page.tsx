import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '../../lib/auth';
import { listProspects } from '../../lib/prospects';
import { StateView } from '../../components/StateView';

export const metadata: Metadata = { title: 'Daftar prospek' };
export const dynamic = 'force-dynamic';

/**
 * Daftar prospek (SCR-06, FR-G01). Pengunjung yang belum masuk diarahkan ke halaman
 * masuk dengan penjelasan alasannya (FLOW-04).
 */
export default async function ProspectListPage() {
  const user = await currentUser();
  if (!user)
    redirect('/masuk?next=/prospek&alasan=Simpan+hasil+analisis+sebagai+prospek+setelah+masuk.');

  const prospects = listProspects(user.id);

  return (
    <>
      <h1>Prospek</h1>
      <p className="muted">
        Setiap prospek menyimpan hasil analisisnya sendiri, jadi saat dibuka lagi isinya persis sama
        dengan saat disimpan.
      </p>

      {prospects.length === 0 ? (
        <StateView
          kind="empty"
          title="Belum ada prospek."
          description="Jalankan analisis lalu simpan hasilnya di sini. Prospek bisa diberi catatan dan status."
          action={
            <Link className="btn" href="/analisis/baru">
              Jalankan analisis baru
            </Link>
          }
        />
      ) : (
        <ul className="prospect-list">
          {prospects.map((p) => (
            <li key={p.id}>
              <div>
                <Link href={`/prospek/${p.id}`}>
                  <strong>{p.title}</strong>
                </Link>
                <br />
                <span className="muted small">
                  Status: {p.status} | dibuat {p.createdAt.slice(0, 10)} | {p.notes.length} catatan
                </span>
              </div>
              <Link className="btn secondary" href={`/prospek/${p.id}`}>
                Buka
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
