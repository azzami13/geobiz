import { describe, expect, it } from 'vitest';
import {
  DRAFT_SCORING_METHOD,
  buildFactors,
  checkComparability,
  evaluate,
  methodFromSpec,
  runAnalysis,
} from './index';
import type { AnalysisInput, IndicatorValue, Region } from './types';

const regions: Region[] = [
  { code: 'TST-A1', name: 'Alfa', geoLevel: 'REGENCY_CITY' },
  { code: 'TST-B1', name: 'Bravo', geoLevel: 'REGENCY_CITY' },
  { code: 'TST-C1', name: 'Charlie', geoLevel: 'REGENCY_CITY' },
];

const definitions = [
  {
    id: 'IND_A',
    nameId: 'Indikator A',
    unit: 'satuan',
    kind: 'RAW' as const,
    geoLevels: ['REGENCY_CITY' as const],
    requiredForScoring: true,
    maxAgeYears: null,
    periodToleranceYears: 0,
    minCompleteness: null,
  },
  {
    id: 'IND_B',
    nameId: 'Indikator B',
    unit: 'satuan',
    kind: 'RAW' as const,
    geoLevels: ['REGENCY_CITY' as const],
    requiredForScoring: true,
    maxAgeYears: null,
    periodToleranceYears: 0,
    minCompleteness: null,
  },
];

const value = (
  regionCode: string,
  indicatorId: string,
  v: number,
  period = '2023',
): IndicatorValue => ({
  regionCode,
  indicatorId,
  value: v,
  unit: 'satuan',
  referencePeriod: period,
  status: v === 0 ? 'ZERO' : 'VALID',
  datasetCode: 'DS-1',
});

const cells = [
  value('TST-A1', 'IND_A', 10),
  value('TST-B1', 'IND_A', 20),
  value('TST-C1', 'IND_A', 30),
  value('TST-A1', 'IND_B', 100),
  value('TST-B1', 'IND_B', 200),
  value('TST-C1', 'IND_B', 300),
];

describe('metode skor berversi', () => {
  it('TC-DOM-060: metode draft tidak menghasilkan skor', () => {
    expect(DRAFT_SCORING_METHOD.status).toBe('DRAFT');
  });

  it('TC-DOM-061: skor memakai normalisasi min-maks per indikator', () => {
    const spec = { ...DRAFT_SCORING_METHOD, requiredIndicators: ['IND_A', 'IND_B'] };
    const scores = evaluate(cells, regions, spec);
    expect(scores.map((s) => s.regionCode)).toEqual(['TST-C1', 'TST-B1', 'TST-A1']);
    expect(scores[0]?.score).toBe(100);
    expect(scores[2]?.score).toBe(0);
    expect(scores[0]?.rank).toBe(1);
    expect(scores[2]?.rank).toBe(3);
  });

  it('TC-DOM-062: peringkat memakai pemecah seri kode wilayah', () => {
    const spec = { ...DRAFT_SCORING_METHOD, requiredIndicators: ['IND_A'] };
    const same = [
      value('TST-A1', 'IND_A', 5),
      value('TST-B1', 'IND_A', 5),
      value('TST-C1', 'IND_A', 5),
    ];
    const scores = evaluate(same, regions, spec);
    expect(scores.map((s) => s.regionCode)).toEqual(['TST-A1', 'TST-B1', 'TST-C1']);
    expect(scores.map((s) => s.rank)).toEqual([1, 2, 3]);
  });

  it('TC-DOM-063: wilayah tanpa data wajib tidak diberi skor', () => {
    const withMissing = [...cells, { ...value('TST-C1', 'IND_A', 0), value: null, status: 'MISSING' as const }];
    const spec = { ...DRAFT_SCORING_METHOD, requiredIndicators: ['IND_A', 'IND_B'] };
    const scores = evaluate(withMissing, regions, spec);
    expect(scores.map((s) => s.regionCode)).not.toContain('TST-C1');
    expect(scores.length).toBe(2);
  });

  it('TC-DOM-064: faktor pendukung dan pembatas berasal dari aturan metode', () => {
    const spec = { ...DRAFT_SCORING_METHOD, requiredIndicators: ['IND_A', 'IND_B'] };
    const scores = evaluate(cells, regions, spec);
    const factors = buildFactors(cells, regions, spec, scores);
    expect(factors.supporting.length).toBeGreaterThan(0);
    expect(factors.limiting.length).toBeGreaterThan(0);
    expect(factors.supporting.every((f) => (f.normalized ?? 0) >= 0.66)).toBe(true);
    expect(factors.limiting.every((f) => (f.normalized ?? 0) <= 0.33)).toBe(true);
  });

  it('TC-DOM-065: hasil analisis tetap tanpa skor saat metode tidak aktif', () => {
    const input: AnalysisInput = {
      scenario: 'cafe_restaurant',
      regions,
      definitions,
      values: cells,
      datasets: [
        {
          code: 'DS-1',
          title: 'Sumber uji',
          publisher: 'Uji',
          sourceKind: 'OFFICIAL_STAT',
          auditStatus: 'ACCEPTED',
          referencePeriod: '2023',
          accessedAt: '2026-01-01',
          license: 'Uji',
          attribution: 'Uji',
        },
      ],
      method: null,
      asOfYear: 2026,
    };
    const result = runAnalysis(input);
    expect(result.status).toBe('COMPARED_ONLY');
    expect(result.scores).toBeNull();
    expect(result.factors).toBeNull();
  });

  it('TC-DOM-066: metode aktif menghasilkan skor dan faktor', () => {
    const input: AnalysisInput = {
      scenario: 'cafe_restaurant',
      regions,
      definitions,
      values: cells,
      datasets: [
        {
          code: 'DS-1',
          title: 'Sumber uji',
          publisher: 'Uji',
          sourceKind: 'OFFICIAL_STAT',
          auditStatus: 'ACCEPTED',
          referencePeriod: '2023',
          accessedAt: '2026-01-01',
          license: 'Uji',
          attribution: 'Uji',
        },
      ],
      method: methodFromSpec({
        ...DRAFT_SCORING_METHOD,
        status: 'ACTIVE',
        requiredIndicators: ['IND_A', 'IND_B'],
      }),
      asOfYear: 2026,
    };
    const result = runAnalysis(input);
    expect(result.status).toBe('SCORED');
    expect(result.scores?.length).toBe(3);
    expect(result.factors).not.toBeNull();
  });

  it('TC-DOM-067: hasil kanonis tetap sama untuk masukan yang sama', () => {
    const base: AnalysisInput = {
      scenario: 'cafe_restaurant',
      regions,
      definitions,
      values: cells,
      datasets: [
        {
          code: 'DS-1',
          title: 'Sumber uji',
          publisher: 'Uji',
          sourceKind: 'OFFICIAL_STAT',
          auditStatus: 'ACCEPTED',
          referencePeriod: '2023',
          accessedAt: '2026-01-01',
          license: 'Uji',
          attribution: 'Uji',
        },
      ],
      method: null,
      asOfYear: 2026,
    };
    const a = runAnalysis(base);
    const b = runAnalysis({ ...base, values: [...cells].reverse() });
    expect(a.inputHash).toBe(b.inputHash);
  });

  it('TC-DOM-068: keterbandingan tetap menandai indikator dengan data hilang', () => {
    const cmp = checkComparability(regions, definitions, [
      ...cells,
      { ...value('TST-C1', 'IND_B', 0), value: null, status: 'MISSING' as const },
    ]);
    const indB = cmp.find((c) => c.indicatorId === 'IND_B');
    expect(indB?.comparable).toBe(false);
    expect(indB?.reasons).toContain('NILAI_TIDAK_LENGKAP');
    expect(indB?.completeness.numerator).toBe(2);
    expect(indB?.completeness.denominator).toBe(3);
  });
});
