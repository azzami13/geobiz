import { sortReasons } from './comparability';
import type {
  DatasetInfo,
  EligibilityResult,
  IndicatorComparability,
  IndicatorDefinition,
  IndicatorValue,
  ReasonCode,
  Region,
  ScoringMethod,
} from './types';

const USABLE_AUDIT = new Set(['ACCEPTED', 'CONDITIONAL']);

export function isMethodActive(method: ScoringMethod | null): method is ScoringMethod {
  return method !== null && method.status === 'ACTIVE' && typeof method.evaluator === 'function';
}

/**
 * Kelayakan skor (SRS BR-07, BR-09, BR-12). Skor hanya boleh dihitung bila `eligible` true.
 * Data demo selalu menghalangi skor (BR-12).
 */
export function checkScoreEligibility(params: {
  regions: readonly Region[];
  definitions: readonly IndicatorDefinition[];
  cells: readonly IndicatorValue[];
  comparability: readonly IndicatorComparability[];
  datasets: readonly DatasetInfo[];
  method: ScoringMethod | null;
}): EligibilityResult {
  const { regions, definitions, cells, comparability, datasets, method } = params;
  const reasons = new Set<ReasonCode>();

  if (regions.length < 2) reasons.add('WILAYAH_KURANG_DARI_DUA');
  if (!isMethodActive(method)) reasons.add('METODE_TIDAK_AKTIF');

  const required = new Set(definitions.filter((d) => d.requiredForScoring).map((d) => d.id));
  const requiredCells = cells.filter((c) => required.has(c.indicatorId));

  for (const cmp of comparability) {
    if (!required.has(cmp.indicatorId)) continue;
    for (const r of cmp.reasons) reasons.add(r);
    const def = definitions.find((d) => d.id === cmp.indicatorId);
    if (def?.minCompleteness != null && cmp.completeness.denominator > 0) {
      const ratio = cmp.completeness.numerator / cmp.completeness.denominator;
      if (ratio < def.minCompleteness) reasons.add('KELENGKAPAN_DI_BAWAH_AMBANG');
    }
  }

  const known = new Map(datasets.map((d) => [d.code, d]));
  const used = new Set(
    requiredCells.flatMap((c) => c.datasetCode.split('+').filter((code) => code !== '')),
  );
  for (const code of used) {
    const ds = known.get(code);
    if (!ds || !USABLE_AUDIT.has(ds.auditStatus)) reasons.add('DATASET_TIDAK_LOLOS_AUDIT');
    if (ds?.sourceKind === 'DEMO') reasons.add('DATA_DEMO');
  }

  const sorted = sortReasons(reasons);
  return { eligible: sorted.length === 0, reasons: sorted };
}
