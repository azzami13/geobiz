import { DRAFT_SCORING_METHOD, methodFromSpec } from './scoring';
import type { ScoringMethodSpec } from './scoring';
import type { ScoringMethod } from './types';

/**
 * Registri metode skor (SRS FR-D08, SDD 5.4). Metode adalah data berversi, bukan kode
 * tersebar. Perubahannya menaikkan versi dan menambah uji regresi (NFR-A03).
 *
 * Penting: sampai gerbang G-2 melepas, semua metode berstatus DRAFT sehingga tidak pernah
 * menghasilkan skor pada alur normal. Panggilan eksplisit `methodFromSpec` dipakai hanya
 * oleh jalur yang ditandai (mis. pratinjau di UI).
 */
const SPECS: readonly ScoringMethodSpec[] = [DRAFT_SCORING_METHOD];

export function listMethods(): ScoringMethod[] {
  return SPECS.map((spec) => ({
    id: spec.id,
    version: spec.version,
    status: spec.status,
    evaluator: null,
    params: spec as unknown as Record<string, unknown>,
  }));
}

/** Metode yang boleh dipakai untuk menghitung skor: status ACTIVE dan punya evaluator. */
export function activeMethod(): ScoringMethod | null {
  const spec = SPECS.find((s) => s.status === 'ACTIVE');
  return spec ? methodFromSpec(spec) : null;
}

/** Metode yang dipakai saat analisis dijalankan (null sampai metode disetujui). */
export function currentMethod(): ScoringMethod | null {
  return activeMethod();
}
