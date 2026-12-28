import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthForm } from '../../components/AuthForm';
import { currentUser } from '../../lib/auth';

export const metadata: Metadata = { title: 'Daftar' };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const user = await currentUser();
  if (user) redirect(next && next.startsWith('/') ? next : '/prospek');

  return (
    <div className="auth-page">
      <h1>Daftar akun</h1>
      <p className="muted">
        Data yang dikumpulkan seperlunya: nama tampilan, email, dan kata sandi. Tidak ada data
        pribadi lain yang diminta.
      </p>
      <AuthForm mode="register" next={next ?? '/prospek'} />
      <p className="muted small">
        Sudah punya akun? <Link href="/masuk">Masuk</Link>.
      </p>
    </div>
  );
}
