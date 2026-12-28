'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogoutButton } from './LogoutButton';

const LINKS = [
  { href: '/jelajah', label: 'Jelajah' },
  { href: '/analisis/baru', label: 'Analisis baru' },
  { href: '/prospek', label: 'Prospek' },
  { href: '/data', label: 'Sumber data' },
  { href: '/metode', label: 'Metode' },
];

/** Navigasi utama. Halaman aktif ditandai; di layar sempit daftar dibuka lewat tombol Menu. */
export function SiteNav({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const link = (href: string, label: string) => (
    <li key={href}>
      <Link
        href={href}
        aria-current={pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined}
      >
        {label}
      </Link>
    </li>
  );

  return (
    <nav className="site-nav" aria-label="Navigasi utama">
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="menu-utama"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? 'Tutup menu' : 'Menu'}
      </button>
      <ul id="menu-utama" className={open ? 'open' : undefined}>
        {LINKS.map((l) => link(l.href, l.label))}
        {signedIn ? (
          <>
            {link('/akun', 'Akun')}
            <li>
              <LogoutButton />
            </li>
          </>
        ) : (
          link('/masuk', 'Masuk')
        )}
      </ul>
    </nav>
  );
}
