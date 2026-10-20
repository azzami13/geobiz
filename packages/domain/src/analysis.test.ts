import { describe, expect, it } from 'vitest';
import { runAnalysis } from './analysis';
import { checkComparability } from './comparability';
import { computeIndicators } from './indicators';
import { datasets, defs, fullRegionValues, mkDataset, mkRegion, mkValue } from './fixtures';
import type { AnalysisInput, ScoringMethod } from './types';

const ACTIVE: ScoringMethod = {
  id: 'uji',
  version: '0.0',
  status: 'ACTIVE',
  evaluator: (_cells, regions) =>
    regions.map((r, i) => ({ regionCode: r.code, score: 100 - i, category: 'uji', rank: i + 1 })),
};

const base = (over: Partial<AnalysisInput> = {}): AnalysisInput => ({
  scenario: 'cafe_restaurant',
  regions: [mkRegion('R1'), mkRegion('R2'), mkRegion('R3')],
  definitions: defs,
  values: ['R1', 'R2', 'R3'].flatMap((c) => fullRegionValues(c)),
  datasets,
  method: ACTIVE,
  asOfYear: 2026,
  ...over,
});

describe('keterbandingan (BR-01..05)', () => {
  it('TC-DOM-001 wilayah beda level -> TINGKAT_BERBEDA', () => {
    const regions = [mkRegion('R1'), mkRegion('K1', 'DISTRICT')];
    const cells = computeIndicators(regions, defs, fullRegionValues('R1'), 2026);
    const cmp = checkComparability(regions, defs, cells);
    expect(cmp.every((c) => c.reasons.includes('TINGKAT_BERBEDA'))).toBe(true);
  });

  it('TC-DOM-003 periode berselisih melebihi toleransi -> PERIODE_BERBEDA', () => {
    const values = [
      ...fullRegionValues('R1'),
      ...fullRegionValues('R2').map((v) => ({ ...v, referencePeriod: '2022' })),
    ];
    const r = runAnalysis(base({ regions: [mkRegion('R1'), mkRegion('R2')], values }));
    const pop = r.comparability.find((c) => c.indicatorId === 'POP');
    expect(pop?.reasons).toContain('PERIODE_BERBEDA');
    expect(r.status).toBe('CANNOT_ASSESS');
    expect(r.scores).toBeNull();
  });

  it('TC-DOM-004 periode dalam toleransi -> sebanding', () => {
    const tolerant = defs.map((d) => ({ ...d, periodToleranceYears: 1 }));
    const values = [
      ...fullRegionValues('R1'),
      ...fullRegionValues('R2').map((v) => ({ ...v, referencePeriod: '2022' })),
    ];
    const r = runAnalysis(
      base({ regions: [mkRegion('R1'), mkRegion('R2')], values, definitions: tolerant }),
    );
    expect(r.comparability.find((c) => c.indicatorId === 'POP')?.comparable).toBe(true);
  });

  it('TC-DOM-005 sumber dataset berbeda -> SUMBER_BERBEDA', () => {
    const values = [
      ...fullRegionValues('R1'),
      ...fullRegionValues('R2').map((v) =>
        v.indicatorId === 'FNB' ? { ...v, datasetCode: 'DS-LAIN' } : v,
      ),
    ];
    const r = runAnalysis(
      base({
        regions: [mkRegion('R1'), mkRegion('R2')],
        values,
        datasets: [...datasets, mkDataset('DS-LAIN')],
      }),
    );
    expect(r.comparability.find((c) => c.indicatorId === 'FNB')?.reasons).toContain(
      'SUMBER_BERBEDA',
    );
  });

  it('TC-DOM-006 seluruh indikator valid -> sebanding dan layak (non-demo, metode aktif)', () => {
    const r = runAnalysis(base());
    expect(r.comparability.every((c) => c.comparable)).toBe(true);
    expect(r.eligibility).toEqual({ eligible: true, reasons: [] });
    expect(r.status).toBe('SCORED');
    expect(r.scores).toHaveLength(3);
  });
});

describe('kelayakan skor (BR-07, BR-09, BR-12)', () => {
  it('TC-DOM-010 metode tidak aktif -> METODE_TIDAK_AKTIF, tanpa skor', () => {
    for (const method of [
      null,
      { ...ACTIVE, status: 'DRAFT' as const },
      { ...ACTIVE, evaluator: null },
    ]) {
      const r = runAnalysis(base({ method }));
      expect(r.eligibility.reasons).toContain('METODE_TIDAK_AKTIF');
      expect(r.scores).toBeNull();
      expect(r.status).toBe('COMPARED_ONLY');
    }
  });

  it('TC-DOM-011 indikator wajib MISSING -> NILAI_TIDAK_LENGKAP dan tidak dinilai', () => {
    const values = base().values.filter((v) => !(v.regionCode === 'R2' && v.indicatorId === 'FNB'));
    const r = runAnalysis(base({ values }));
    expect(r.eligibility.reasons).toContain('NILAI_TIDAK_LENGKAP');
    expect(r.status).toBe('CANNOT_ASSESS');
    expect(r.scores).toBeNull();
  });

  it('TC-DOM-012 indikator STALE -> INDIKATOR_STALE', () => {
    const r = runAnalysis(base({ asOfYear: 2030 }));
    expect(r.eligibility.reasons).toContain('INDIKATOR_STALE');
    expect(r.scores).toBeNull();
  });

  it('TC-DOM-013 indikator INVALID (periode masukan turunan berbeda) tidak layak', () => {
    const values = base().values.map((v) =>
      v.regionCode === 'R1' && v.indicatorId === 'AREA' ? { ...v, referencePeriod: '2022' } : v,
    );
    const r = runAnalysis(base({ values }));
    const cell = r.cells.find((c) => c.regionCode === 'R1' && c.indicatorId === 'DENS');
    expect(cell?.status).toBe('INVALID');
    expect(r.eligibility.eligible).toBe(false);
  });

  it.each(['PENDING', 'NEEDS_FIX', 'REJECTED'] as const)(
    'TC-DOM-014 dataset %s -> DATASET_TIDAK_LOLOS_AUDIT',
    (auditStatus) => {
      const r = runAnalysis(
        base({
          datasets: [
            ...datasets.filter((d) => d.code !== 'DS-FNB'),
            mkDataset('DS-FNB', { auditStatus }),
          ],
        }),
      );
      expect(r.eligibility.reasons).toContain('DATASET_TIDAK_LOLOS_AUDIT');
      expect(r.status).toBe('CANNOT_ASSESS');
    },
  );

  it('TC-DOM-014b dataset tidak dikenal dianggap tidak lolos audit', () => {
    const r = runAnalysis(base({ datasets: [] }));
    expect(r.eligibility.reasons).toContain('DATASET_TIDAK_LOLOS_AUDIT');
  });

  it('TC-DOM-015 dataset CONDITIONAL tetap layak', () => {
    const r = runAnalysis(base());
    expect(r.datasets.find((d) => d.code === 'DS-FNB')?.auditStatus).toBe('CONDITIONAL');
    expect(r.eligibility.eligible).toBe(true);
  });

  it('TC-DOM-016 kelengkapan di bawah ambang', () => {
    const withMin = defs.map((d) => (d.id === 'FNB' ? { ...d, minCompleteness: 1 } : d));
    const values = base().values.filter((v) => !(v.regionCode === 'R3' && v.indicatorId === 'FNB'));
    const r = runAnalysis(base({ definitions: withMin, values }));
    expect(r.eligibility.reasons).toContain('KELENGKAPAN_DI_BAWAH_AMBANG');
  });

  it('TC-DOM-017 kurang dari dua wilayah', () => {
    const r = runAnalysis(base({ regions: [mkRegion('R1')] }));
    expect(r.eligibility.reasons).toContain('WILAYAH_KURANG_DARI_DUA');
    expect(r.scores).toBeNull();
  });

  it('TC-DOM-018 data DEMO tidak pernah menghasilkan skor (BR-12)', () => {
    const demo = datasets.map((d) => ({ ...d, sourceKind: 'DEMO' as const }));
    const r = runAnalysis(base({ datasets: demo }));
    expect(r.eligibility.reasons).toContain('DATA_DEMO');
    expect(r.isDemo).toBe(true);
    expect(r.scores).toBeNull();
    expect(r.status).toBe('COMPARED_ONLY');
  });

  it('TC-DOM-019 beberapa alasan sekaligus dilaporkan dalam urutan stabil', () => {
    const r = runAnalysis(base({ method: null, regions: [mkRegion('R1')], datasets: [] }));
    expect(r.eligibility.reasons).toEqual([
      'WILAYAH_KURANG_DARI_DUA',
      'DATASET_TIDAK_LOLOS_AUDIT',
      'METODE_TIDAK_AKTIF',
    ]);
  });
});

describe('MISSING, ZERO, dan pembagian nol (FR-D07)', () => {
  it('TC-DOM-020 MISSING tidak menjadi nol pada indikator turunan', () => {
    const values = base().values.filter((v) => !(v.regionCode === 'R1' && v.indicatorId === 'FNB'));
    const r = runAnalysis(base({ values }));
    const fnb = r.cells.find((c) => c.regionCode === 'R1' && c.indicatorId === 'FNB');
    const per10k = r.cells.find((c) => c.regionCode === 'R1' && c.indicatorId === 'FNB10K');
    expect(fnb?.status).toBe('MISSING');
    expect(fnb?.value).toBeNull();
    expect(per10k?.status).toBe('MISSING');
    expect(per10k?.value).toBeNull();
  });

  it('TC-DOM-021 ZERO adalah nilai sah dan ikut dihitung', () => {
    const values = base().values.map((v) =>
      v.regionCode === 'R1' && v.indicatorId === 'FNB' ? mkValue('R1', 'FNB', 0) : v,
    );
    const r = runAnalysis(base({ values }));
    expect(r.cells.find((c) => c.regionCode === 'R1' && c.indicatorId === 'FNB')?.status).toBe(
      'ZERO',
    );
    const per10k = r.cells.find((c) => c.regionCode === 'R1' && c.indicatorId === 'FNB10K');
    expect(per10k?.status).toBe('ZERO');
    expect(per10k?.value).toBe(0);
    expect(r.eligibility.eligible).toBe(true);
  });

  it('TC-DOM-022 pembagi nol tidak menghasilkan Infinity atau NaN', () => {
    const values = base().values.map((v) =>
      v.regionCode === 'R1' && v.indicatorId === 'POP' ? mkValue('R1', 'POP', 0) : v,
    );
    const r = runAnalysis(base({ values }));
    for (const c of r.cells) {
      if (c.value !== null) expect(Number.isFinite(c.value)).toBe(true);
    }
    expect(r.cells.find((c) => c.regionCode === 'R1' && c.indicatorId === 'FNB10K')?.status).toBe(
      'MISSING',
    );
  });

  it('TC-DOM-030/031 indikator turunan sesuai hitungan manual', () => {
    const r = runAnalysis(
      base({
        values: fullRegionValues('R1', 200000, 400, 800).concat(fullRegionValues('R2')),
        regions: [mkRegion('R1'), mkRegion('R2')],
      }),
    );
    expect(r.cells.find((c) => c.regionCode === 'R1' && c.indicatorId === 'DENS')?.value).toBe(500);
    expect(r.cells.find((c) => c.regionCode === 'R1' && c.indicatorId === 'FNB10K')?.value).toBe(
      40,
    );
  });

  it('wilayah di luar tingkat indikator -> NOT_APPLICABLE', () => {
    const r = runAnalysis(base({ regions: [mkRegion('R1'), mkRegion('K1', 'DISTRICT')] }));
    const cell = r.cells.find((c) => c.regionCode === 'K1' && c.indicatorId === 'POP');
    expect(cell?.status).toBe('NOT_APPLICABLE');
    expect(r.eligibility.reasons).toContain('TINGKAT_BERBEDA');
  });
});

describe('reproduksibilitas (NFR-A01)', () => {
  it('TC-DOM-050 masukan sama menghasilkan hasil identik', () => {
    expect(runAnalysis(base())).toEqual(runAnalysis(base()));
  });

  it('TC-DOM-051 urutan masukan diacak menghasilkan hasil sama', () => {
    const a = base();
    const b = base({
      regions: [...a.regions].reverse(),
      values: [...a.values].reverse(),
      definitions: [...a.definitions].reverse(),
      datasets: [...a.datasets].reverse(),
    });
    expect(runAnalysis(b)).toEqual(runAnalysis(a));
  });

  it('sidik jari masukan berubah bila data berubah', () => {
    const changed = base().values.map((v, i) =>
      i === 0 ? { ...v, value: (v.value ?? 0) + 1 } : v,
    );
    expect(runAnalysis(base({ values: changed })).inputHash).not.toBe(
      runAnalysis(base()).inputHash,
    );
  });
});
