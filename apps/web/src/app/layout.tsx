import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { LogoutButton } from '../components/LogoutButton';
import { currentUser } from '../lib/auth';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'GeoBiz Radar', template: '%s | GeoBiz Radar' },
  description:
    'Bandingkan wilayah untuk usaha kafe dan restoran, dengan sumber dan keterbatasan data yang jelas.',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();

  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&display=swap"
        />
      </head>
      <body>
        <div className="demo-bar" role="note">
          Data contoh (DEMO). Angka di sini fiktif dan bukan hasil analisis bisnis.
        </div>
        <header className="site-header">
          <Link href="/" className="wordmark">
            GeoBiz <span>Radar</span>
          </Link>
          <nav className="site-nav" aria-label="Navigasi utama">
            <Link href="/jelajah">Jelajah</Link>
            <Link href="/analisis/baru">Analisis baru</Link>
            <Link href="/prospek">Prospek</Link>
            <Link href="/data">Sumber data</Link>
            <Link href="/metode">Metode</Link>
            {user ? (
              <>
                <Link href="/akun">Akun</Link>
                <LogoutButton />
              </>
            ) : (
              <Link href="/masuk">Masuk</Link>
            )}
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          GeoBiz Radar adalah alat bantu penyaringan awal. Hasilnya bukan jaminan keberhasilan usaha
          dan bukan prediksi omzet atau keuntungan.
        </footer>
      </body>
    </html>
  );
}
