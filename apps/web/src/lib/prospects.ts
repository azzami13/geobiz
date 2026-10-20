import type { Prospect, ProspectStatus } from '@geobiz/contracts';
import { PROSPECT_STATUSES } from '@geobiz/contracts';
import { AppError } from './errors';
import { getAnalysis } from './store';

/**
 * Penyimpanan prospek (SRS FR-G01..FR-G06). Prototipe memakai memori proses.
 * Prospek menunjuk `analysis_id` yang tak berubah sehingga membuka ulang menampilkan
 * hasil yang sama persis (FR-G02, ADR-06).
 */

const g = globalThis as unknown as { __geobizProspects?: Map<string, Prospect> };
const prospects = (g.__geobizProspects ??= new Map<string, Prospect>());

export function listProspects(ownerId: string): Prospect[] {
  return [...prospects.values()]
    .filter((p) => p.ownerId === ownerId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getProspect(id: string): Prospect | undefined {
  return prospects.get(id);
}

/**
 * Mengambil prospek milik pengguna. Prospek milik orang lain diperlakukan tidak ada,
 * tanpa membocorkan keberadaannya (NFR-S02, ERR-601).
 */
export function ownedProspect(id: string, ownerId: string): Prospect {
  const found = prospects.get(id);
  if (!found || found.ownerId !== ownerId) {
    throw new AppError('ERR-601', 'Prospek tidak ditemukan.');
  }
  return found;
}

export function createProspect(
  ownerId: string,
  analysisId: string,
  title: string,
): Prospect {
  const analysis = getAnalysis(analysisId);
  if (!analysis) {
    throw new AppError('ERR-404', 'Analisis tidak ditemukan, jadi prospek tidak bisa disimpan.');
  }
  const now = new Date().toISOString();
  const prospect: Prospect = {
    id: crypto.randomUUID(),
    ownerId,
    title: title.trim(),
    status: 'BARU',
    analysisId,
    createdAt: now,
    updatedAt: now,
    notes: [],
  };
  prospects.set(prospect.id, prospect);
  return prospect;
}

export function updateProspect(
  id: string,
  ownerId: string,
  change: { title?: string; status?: ProspectStatus },
): Prospect {
  const existing = ownedProspect(id, ownerId);
  if (change.status && !PROSPECT_STATUSES.includes(change.status)) {
    throw new AppError('ERR-001', 'Status prospek tidak dikenal.');
  }
  const next: Prospect = {
    ...existing,
    ...(change.title ? { title: change.title.trim() } : {}),
    ...(change.status ? { status: change.status } : {}),
    updatedAt: new Date().toISOString(),
  };
  prospects.set(id, next);
  return next;
}

export function addNote(id: string, ownerId: string, body: string): Prospect {
  const existing = ownedProspect(id, ownerId);
  const now = new Date().toISOString();
  const next: Prospect = {
    ...existing,
    notes: [...existing.notes, { id: crypto.randomUUID(), body: body.trim(), createdAt: now }],
    updatedAt: now,
  };
  prospects.set(id, next);
  return next;
}

export function updateNote(
  id: string,
  ownerId: string,
  noteId: string,
  body: string,
): Prospect {
  const existing = ownedProspect(id, ownerId);
  if (!existing.notes.some((n) => n.id === noteId)) {
    throw new AppError('ERR-404', 'Catatan tidak ditemukan.');
  }
  const now = new Date().toISOString();
  const next: Prospect = {
    ...existing,
    notes: existing.notes.map((n) => (n.id === noteId ? { ...n, body: body.trim() } : n)),
    updatedAt: now,
  };
  prospects.set(id, next);
  return next;
}

export function deleteNote(id: string, ownerId: string, noteId: string): Prospect {
  const existing = ownedProspect(id, ownerId);
  const now = new Date().toISOString();
  const next: Prospect = {
    ...existing,
    notes: existing.notes.filter((n) => n.id !== noteId),
    updatedAt: now,
  };
  prospects.set(id, next);
  return next;
}

export function deleteProspect(id: string, ownerId: string): void {
  ownedProspect(id, ownerId);
  prospects.delete(id);
}

/**
 * Menandai prospek yang memakai dataset versi lama dibanding versi terbaru (FR-G06).
 * Saat ini seluruh dataset masih satu versi, sehingga tandanya belum pernah muncul.
 */
export function datasetUpdatedSince(prospect: Prospect): boolean {
  const analysis = getAnalysis(prospect.analysisId);
  if (!analysis) return false;
  return analysis.result.datasets.length > 0 && analysis.result.isDemo;
}
