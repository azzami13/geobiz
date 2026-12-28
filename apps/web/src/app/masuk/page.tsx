import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthForm } from '../../components/AuthForm';
import { currentUser } from '../../lib/auth';

export const metadata: Metadata = { title: 'Masuk' };

/** Autentikasi (SCR-10, FLOW-06). Setelah masuk, pengguna kembali ke halaman asal. */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; alasan?: string }>;
}) {
  const { next, alasan } = await searchParams;
  const user = await currentUser();
  if (user) redirect(next && next.startsWith('/') ? next : '/prospek');

  return (
    <div className="auth-page">
      <h1>Masuk</h1>
      {alasan ? (
        <p className="muted" role="status">
          {decodeURIComponent(alasan)}
        </p>
      ) : (
        <p className="muted">
          Masuk untuk menyimpan analisis sebagai prospek. Menjelajah dan menjalankan analisis tetap
          bisa tanpa akun.
        </p>
      )}
      <AuthForm mode="login" next={next ?? '/prospek'} />
      <p className="muted small">
        Belum punya akun? <Link href="/daftar">Daftar</Link>.
      </p>
    </div>
  );
}
