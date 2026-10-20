import { checkComparability } from './comparability';
import { checkScoreEligibility, isMethodActive } from './eligibility';
import { fingerprint, stableStringify } from './hash';
import { computeIndicators } from './indicators';
import { buildFactors, methodSpec } from './scoring';
import type {
  AnalysisFactors,
  AnalysisInput,
  AnalysisResult,
  AnalysisStatus,
  MissingInfo,
  ReasonCode,
} from './types';
import { COUNTABLE_STATUSES } from './types';

/** Alasan yang tidak menghalangi perbandingan, hanya menghalangi pemberian skor. */
const NON_BLOCKING_FOR_COMPARISON: ReadonlySet<ReasonCode> = new Set<ReasonCode>([
  'METODE_TIDAK_AKTIF',
  'DATA_DEMO',
]);

/**
 * Menjalankan analisis: eligibility, indikator, evaluasi (bila layak).
 * Fungsi murni dan deterministik: waktu dan versi diberikan lewat masukan (NFR-A01).
 */
export function runAnalysis(input: AnalysisInput): AnalysisResult {
  const regions = [...input.regions].sort((a, b) => a.code.localeCompare(b.code));
  const definitions = [...input.definitions].sort((a, b) => a.id.localeCompare(b.id));
  const datasets = [...input.datasets].sort((a, b) => a.code.localeCompare(b.code));

  const cells = computeIndicators(regions, definitions, input.values, input.asOfYear);
  const comparability = checkComparability(regions, definitions, cells);
  const eligibility = checkScoreEligibility({
    regions,
    definitions,
    cells,
    comparability,
    datasets,
    method: input.method,
  });

  let status: AnalysisStatus = 'CANNOT_ASSESS';
  let scores: AnalysisResult['scores'] = null;
  let factors: AnalysisFactors | null = null;

  if (eligibility.eligible && isMethodActive(input.method) && input.method.evaluator) {
    scores = input.method.evaluator(cells, regions);
    factors = buildFactors(cells, regions, methodSpec(input.method), scores);
    status = 'SCORED';
  } else if (eligibility.reasons.every((r) => NON_BLOCKING_FOR_COMPARISON.has(r))) {
    status = 'COMPARED_ONLY';
  }

  const levels = new Set(regions.map((r) => r.geoLevel));
  const usedDatasetCodes = new Set(
    cells.flatMap((c) => c.datasetCode.split('+').filter((code) => code !== '')),
  );
  const usedDatasets = datasets.filter((d) => usedDatasetCodes.has(d.code));

  const missingInfo: MissingInfo[] = cells
    .filter((c) => !COUNTABLE_STATUSES.has(c.status))
    .map((c) => ({
      regionCode: c.regionCode,
      indicatorId: c.indicatorId,
      status: c.status,
      ...(c.note ? { note: c.note } : {}),
    }));

  const inputHash = fingerprint(
    stableStringify({
      scenario: input.scenario,
      regions,
      definitions,
      values: [...input.values].sort(
        (a, b) =>
          a.regionCode.localeCompare(b.regionCode) || a.indicatorId.localeCompare(b.indicatorId),
      ),
      datasets,
      method: input.method
        ? { id: input.method.id, version: input.method.version, status: input.method.status }
        : null,
      asOfYear: input.asOfYear,
    }),
  );

  return {
    schemaVersion: 1,
    scenario: input.scenario,
    status,
    geoLevel: levels.size === 1 ? ([...levels][0] ?? null) : null,
    regions,
    indicators: definitions.map((d) => ({
      id: d.id,
      nameId: d.nameId,
      unit: d.unit,
      kind: d.kind,
      requiredForScoring: d.requiredForScoring,
      ...(d.limitation ? { limitation: d.limitation } : {}),
    })),
    cells,
    comparability,
    standardIndicatorIds: comparability.filter((c) => c.comparable).map((c) => c.indicatorId),
    eligibility,
    missingInfo,
    datasets: usedDatasets,
    scores,
    factors,
    method: input.method ? { id: input.method.id, version: input.method.version } : null,
    isDemo: usedDatasets.some((d) => d.sourceKind === 'DEMO'),
    inputHash,
  };
}
