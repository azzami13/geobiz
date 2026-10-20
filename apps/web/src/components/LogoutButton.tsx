'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

/** Keluar dari sesi (SRS FR-H01). Permintaan memakai API yang sama dengan masuk. */
export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const keluar = async () => {
    setBusy(true);
    try {
      await fetch('/api/v1/auth', { method: 'DELETE' });
      router.push('/');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" className="link-btn" disabled={busy} onClick={keluar}>
      {busy ? 'Keluar...' : 'Keluar'}
    </button>
  );
}
