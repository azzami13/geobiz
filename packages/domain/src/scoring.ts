import type {
  AnalysisFactors,
  FactorEntry,
  IndicatorValue,
  Region,
  RegionScore,
  ScoringMethod,
} from './types';
import { COUNTABLE_STATUSES } from './types';

/**
 * Metode skor berversi (SRS FR-D08, SDD 5.4). Rumus masuk sebagai data, bukan kode,
 * sehingga perubahan metode menaikkan versi dan menambah uji regresi (NFR-A03).
 *
 * Rumus pada versi ini adalah placeholder terstruktur: normalisasi min-maks per indikator
 * dengan arah pengaruh eksplisit, skor rata-rata indikator wajib, dan kategori ambang.
 * Metode berstatus DRAFT sampai disetujui (gerbang G-2), sehingga tidak pernah dipakai
 * untuk menghasilkan skor pada alur normal.
 */
export interface ScoringMethodSpec {
  id: string;
  version: string;
  status: 'DRAFT' | 'ACTIVE' | 'RETIRED';
  requiredIndicators: readonly string[];
  optionalIndicators: readonly string[];
  /** Arah pengaruh per indikator. Kompetisi tidak otomatis buruk (BR-11). */
  direction: Record<string, 'higher_better' | 'lower_better'>;
  normalization: 'MIN_MAX';
  missingPolicy: 'EXCLUDE_REGION';
  categories: readonly { readonly min: number; readonly max: number; readonly label: string }[];
}

export const DRAFT_SCORING_METHOD: ScoringMethodSpec = {
  id: 'scoring_v0.1',
  version: '0.1',
  status: 'DRAFT',
  requiredIndicators: ['IND_POP_DENSITY', 'IND_FNB_PER_10K'],
  optionalIndicators: ['IND_POP_TOTAL', 'IND_AREA_KM2', 'IND_FNB_COUNT'],
  direction: {
    IND_POP_DENSITY: 'higher_better',
    IND_FNB_PER_10K: 'higher_better',
    IND_POP_TOTAL: 'higher_better',
    IND_AREA_KM2: 'lower_better',
    IND_FNB_COUNT: 'lower_better',
  },
  normalization: 'MIN_MAX',
  missingPolicy: 'EXCLUDE_REGION',
  categories: [
    { min: 0, max: 39.999, label: 'Rendah' },
    { min: 40, max: 69.999, label: 'Sedang' },
    { min: 70, max: 100, label: 'Tinggi' },
  ],
};

/**
 * Menyusun spesifikasi metode dari metode domain yang aktif. Parameter metode disimpan
 * sebagai data pada `ScoringMethod`; evaluator bawaan memakai spesifikasi default
 * bila metode tidak membawa parameter khusus.
 */
export function methodSpec(method: ScoringMethod): ScoringMethodSpec {
  const params = method.params as Partial<ScoringMethodSpec> | undefined;
  return {
    ...DRAFT_SCORING_METHOD,
    ...params,
    id: method.id,
    version: method.version,
    status: method.status,
  };
}

/** Konversi spesifikasi metode menjadi ScoringMethod domain (dengan evaluator). */
export function methodFromSpec(spec: ScoringMethodSpec): ScoringMethod {
  return {
    id: spec.id,
    version: spec.version,
    status: spec.status,
    evaluator: (cells, regions) => evaluate(cells, regions, spec),
  };
}

interface Normalized {
  regionCode: string;
  indicatorId: string;
  value: number;
  normalized: number;
}

/**
 * Normalisasi min-maks per indikator. sharpened: nilai sama pada semua wilayah
 * mendapat 0,5 supaya tidak mendapat nilai ekstrem yang tidak berdasar.
 */
function normalize(
  cells: readonly IndicatorValue[],
  regions: readonly Region[],
  indicatorId: string,
  direction: 'higher_better' | 'lower_better',
): Normalized[] {
  const own = cells
    .filter((c) => c.indicatorId === indicatorId && COUNTABLE_STATUSES.has(c.status))
    .filter((c) => c.value !== null);
  if (own.length === 0) return [];

  const values = own.map((c) => c.value as number);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;

  const byRegion = new Map(own.map((c) => [c.regionCode, c.value as number]));
  const out: Normalized[] = [];
  for (const region of regions) {
    const value = byRegion.get(region.code);
    if (value === undefined) continue;
    let normalized: number;
    if (span === 0) normalized = 0.5;
    else {
      const ratio = (value - min) / span;
      normalized = direction === 'higher_better' ? ratio : 1 - ratio;
    }
    out.push({ regionCode: region.code, indicatorId, value, normalized });
  }
  return out;
}

/**
 * Sel efektif untuk satu pasangan (wilayah, indikator). Bila ada baris yang tidak
 * countable, pasangan itu dianggap tidak tersedia: data hilang tidak boleh dihitung
 * sebagai nol (FR-D07).
 */
function effectiveCell(
  cells: readonly IndicatorValue[],
  regionCode: string,
  indicatorId: string,
): IndicatorValue | undefined {
  const own = cells.filter((c) => c.regionCode === regionCode && c.indicatorId === indicatorId);
  if (own.length === 0) return undefined;
  if (own.some((c) => !COUNTABLE_STATUSES.has(c.status))) {
    return own.find((c) => !COUNTABLE_STATUSES.has(c.status));
  }
  return own[0];
}

function categoryFor(spec: ScoringMethodSpec, score: number): string {
  const found = spec.categories.find((c) => score >= c.min && score <= c.max);
  return found ? found.label : 'Tidak terkategori';
}

/**
 * Menghitung skor per wilayah (SRS FR-D03). Wilayah yang salah satu indikator wajibnya
 * tidak countable TIDAK diberi skor; `null` berarti tidak dinilai, bukan nol (FR-D07).
 * Peringkat memakai pemecah seri kode wilayah agar hasil dapat direproduksi (BR-10).
 */
export function evaluate(
  cells: readonly IndicatorValue[],
  regions: readonly Region[],
  spec: ScoringMethodSpec,
): RegionScore[] {
  const sortedRegions = [...regions].sort((a, b) => a.code.localeCompare(b.code));

  const perRegion = new Map<string, { sum: number; count: number }>();
  for (const region of sortedRegions) {
    let sum = 0;
    let count = 0;
    let eligible = true;
    for (const indicatorId of spec.requiredIndicators) {
      const cell = effectiveCell(cells, region.code, indicatorId);
      if (!cell || cell.value === null || !COUNTABLE_STATUSES.has(cell.status)) {
        eligible = false;
        break;
      }
      const n = normalize(cells, sortedRegions, indicatorId, spec.direction[indicatorId] ?? 'higher_better');
      const found = n.find((x) => x.regionCode === region.code);
      if (!found) {
        eligible = false;
        break;
      }
      sum += found.normalized;
      count += 1;
    }
    if (eligible && count > 0) perRegion.set(region.code, { sum, count });
  }

  const scored = [...perRegion.entries()].map(([regionCode, { sum, count }]) => {
    const score = Math.round((sum / count) * 1000) / 10;
    return { regionCode, score, category: categoryFor(spec, score), rank: 0 };
  });

  scored.sort((a, b) => b.score - a.score || a.regionCode.localeCompare(b.regionCode));
  scored.forEach((s, i) => {
    s.rank = i + 1;
  });
  return scored;
}

/**
 * Faktor pendukung, pembatas, dan informasi belum tersedia (SRS FR-D06).
 * Berasal dari aturan metode, bukan dari tebakan atau AI.
 */
export function buildFactors(
  cells: readonly IndicatorValue[],
  regions: readonly Region[],
  spec: ScoringMethodSpec,
  scores: readonly { regionCode: string; score: number }[],
): AnalysisFactors {
  const supporting: FactorEntry[] = [];
  const limiting: FactorEntry[] = [];
  const missing: FactorEntry[] = [];

  const scoredCodes = new Set(scores.map((s) => s.regionCode));
  const relevant = spec.requiredIndicators.concat(spec.optionalIndicators);

  for (const region of [...regions].sort((a, b) => a.code.localeCompare(b.code))) {
    for (const indicatorId of relevant) {
      const cell = effectiveCell(cells, region.code, indicatorId);
      if (!cell) continue;

      if (!COUNTABLE_STATUSES.has(cell.status)) {
        missing.push({
          regionCode: region.code,
          indicatorId,
          status: cell.status,
          ...(cell.note ? { note: cell.note } : {}),
        });
        continue;
      }
      if (!scoredCodes.has(region.code)) continue;

      const n = normalize(cells, regions, indicatorId, spec.direction[indicatorId] ?? 'higher_better');
      const found = n.find((x) => x.regionCode === region.code);
      if (!found) continue;

      const entry: FactorEntry = {
        regionCode: region.code,
        indicatorId,
        value: cell.value,
        unit: cell.unit,
        referencePeriod: cell.referencePeriod,
        normalized: Math.round(found.normalized * 1000) / 10,
      };
      if (found.normalized >= 0.66) supporting.push(entry);
      else if (found.normalized <= 0.33) limiting.push(entry);
    }
  }

  return { supporting, limiting, missing };
}
