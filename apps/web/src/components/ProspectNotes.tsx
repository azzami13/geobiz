'use client';

import { useState } from 'react';
import type { ProspectNote } from '@geobiz/contracts';
import { formatDate } from '../lib/format';

/** Catatan prospek (FR-G03): tambah, ubah, dan hapus. */
export function ProspectNotes({
  prospectId,
  initialNotes,
}: {
  prospectId: string;
  initialNotes: readonly ProspectNote[];
}) {
  const [notes, setNotes] = useState<ProspectNote[]>([...initialNotes]);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editBody, setEditBody] = useState('');

  const reload = async () => {
    const res = await fetch(`/api/v1/prospects/${prospectId}`);
    if (res.ok) {
      const data = (await res.json()) as { prospect: { notes: ProspectNote[] } };
      setNotes(data.prospect.notes);
    }
  };

  const add = async () => {
    if (body.trim().length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/prospects/${prospectId}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(data?.error?.message ?? 'Catatan gagal disimpan.');
      }
      setBody('');
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Catatan gagal disimpan.');
    } finally {
      setBusy(false);
    }
  };

  const save = async (noteId: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/prospects/${prospectId}/notes?noteId=${noteId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: editBody }),
      });
      if (!res.ok) throw new Error('Catatan gagal diperbarui.');
      setEditing(null);
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Catatan gagal diperbarui.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (noteId: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/prospects/${prospectId}/notes?noteId=${noteId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Catatan gagal dihapus.');
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Catatan gagal dihapus.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="notes">
      {notes.length === 0 ? (
        <p className="muted">
          Belum ada catatan. Catatan membantu mengingat alasan sebuah wilayah dipilih.
        </p>
      ) : (
        <ul className="note-list">
          {notes.map((n) => (
            <li key={n.id}>
              {editing === n.id ? (
                <div className="field">
                  <label htmlFor={`edit-${n.id}`}>Ubah catatan</label>
                  <textarea
                    id={`edit-${n.id}`}
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                    rows={3}
                  />
                  <button
                    type="button"
                    className="btn secondary"
                    disabled={busy}
                    onClick={() => save(n.id)}
                  >
                    Simpan
                  </button>{' '}
                  <button
                    type="button"
                    className="btn secondary"
                    disabled={busy}
                    onClick={() => setEditing(null)}
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <>
                  <p className="note-body">{n.body}</p>
                  <p className="muted small">{formatDate(n.createdAt)}</p>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      setEditing(n.id);
                      setEditBody(n.body);
                    }}
                  >
                    Ubah
                  </button>{' '}
                  <button
                    type="button"
                    className="link-btn danger"
                    disabled={busy}
                    onClick={() => remove(n.id)}
                  >
                    Hapus
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="field">
        <label htmlFor="catatan-baru">Tambah catatan</label>
        <textarea
          id="catatan-baru"
          value={body}
          rows={3}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Misalnya: perlu survei lapangan di sekitar kampus"
        />
        {error ? (
          <p className="error-msg" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="button"
          className="btn secondary"
          disabled={busy || body.trim().length === 0}
          onClick={add}
        >
          {busy ? 'Menyimpan...' : 'Tambah catatan'}
        </button>
      </div>
    </div>
  );
}
