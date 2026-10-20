'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Prospect } from '@geobiz/contracts';
import { PROSPECT_STATUSES } from '@geobiz/contracts';

/** Pengendali prospek (CMP-14): ubah status, ganti judul, hapus. */
export function ProspectControls({ prospect }: { prospect: Prospect }) {
  const router = useRouter();
  const [status, setStatus] = useState(prospect.status);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const simpan = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/prospects/${prospect.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
        throw new Error(data?.error?.message ?? 'Status gagal disimpan.');
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Status gagal disimpan.');
    } finally {
      setBusy(false);
    }
  };

  const hapus = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/v1/prospects/${prospect.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Prospek gagal dihapus.');
      router.push('/prospek');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Prospek gagal dihapus.');
      setBusy(false);
    }
  };

  return (
    <div className="prospect-controls">
      <div className="field">
        <label htmlFor="status-prospek">Status prospek</label>
        <select
          id="status-prospek"
          value={status}
          onChange={(e) => setStatus(e.target.value as Prospect['status'])}
        >
          {PROSPECT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      {error ? (
        <p className="error-msg" role="alert">
          {error}
        </p>
      ) : null}
      <p style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn secondary" disabled={busy} onClick={simpan}>
          Simpan status
        </button>
        {confirmDelete ? (
          <>
            <button type="button" className="btn danger" disabled={busy} onClick={hapus}>
              Ya, hapus prospek
            </button>
            <button
              type="button"
              className="btn secondary"
              disabled={busy}
              onClick={() => setConfirmDelete(false)}
            >
              Batal
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn secondary"
            disabled={busy}
            onClick={() => setConfirmDelete(true)}
          >
            Hapus prospek
          </button>
        )}
      </p>
      {confirmDelete ? (
        <p className="muted small">
          Menghapus prospek akan menghapus catatan yang tersimpan di dalamnya. Tindakan ini tidak
          bisa dibatalkan.
        </p>
      ) : null}
    </div>
  );
}
