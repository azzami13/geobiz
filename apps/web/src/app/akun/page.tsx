import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LogoutButton } from '../../components/LogoutButton';
import { currentUser } from '../../lib/auth';
import { listProspects } from '../../lib/prospects';

export const metadata: Metadata = { title: 'Pengaturan akun' };
export const dynamic = 'force-dynamic';

/** Pengaturan akun (SCR-11, FR-H04). */
export default async function AccountPage() {
  const user = await currentUser();
  if (!user) redirect('/masuk?next=/akun');
  const prospects = listProspects(user.id);

  return (
    <>
      <h1>Akun</h1>
      <dl className="prov-list">
        <dt>Nama tampilan</dt>
        <dd>{user.name}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>Prospek tersimpan</dt>
        <dd>{prospects.length}</dd>
      </dl>

      <p>
        <Link className="btn secondary" href="/prospek">
          Buka daftar prospek
        </Link>
      </p>

      <h2>Keluar</h2>
      <p className="muted">Keluar akan mengakhiri sesi di perangkat ini.</p>
      <LogoutButton />
    </>
  );
}
