import { describe, expect, it } from 'vitest';
import {
  TemplateProvider,
  buildEvidencePayload,
  createExplanation,
  validateExplanation,
} from './explanation';
import type { ExplanationProvider } from './explanation';
import type { AnalysisResult } from '@geobiz/domain';

function hasil(over: Partial<AnalysisResult> = {}): AnalysisResult {
  return {
    schemaVersion: 1,
    scenario: 'cafe_restaurant',
    status: 'COMPARED_ONLY',
    geoLevel: 'REGENCY_CITY',
    regions: [
      { code: 'TST-A1', name: 'Alfa', geoLevel: 'REGENCY_CITY' },
      { code: 'TST-B1', name: 'Bravo', geoLevel: 'REGENCY_CITY' },
    ],
    indicators: [
      { id: 'IND_A', nameId: 'Indikator A', unit: 'satuan', kind: 'RAW', requiredForScoring: true },
    ],
    cells: [
      {
        regionCode: 'TST-A1',
        indicatorId: 'IND_A',
        value: 120,
        unit: 'satuan',
        referencePeriod: '2023',
        status: 'VALID',
        datasetCode: 'DS-1',
      },
      {
        regionCode: 'TST-B1',
        indicatorId: 'IND_A',
        value: 80,
        unit: 'satuan',
        referencePeriod: '2023',
        status: 'VALID',
        datasetCode: 'DS-1',
      },
    ],
    comparability: [
      { indicatorId: 'IND_A', comparable: true, reasons: [], completeness: { numerator: 2, denominator: 2 } },
    ],
    standardIndicatorIds: ['IND_A'],
    eligibility: { eligible: false, reasons: ['METODE_TIDAK_AKTIF'] },
    missingInfo: [],
    datasets: [],
    scores: null,
    factors: null,
    method: null,
    isDemo: true,
    inputHash: 'abc123',
    ...over,
  };
}

describe('subsistem penjelasan', () => {
  it('TC-AI-001: payload bukti hanya berisi angka hasil kanonis', () => {
    const payload = buildEvidencePayload(hasil());
    expect(payload.regions).toHaveLength(2);
    expect(payload.regions[0]?.values[0]?.value).toBe(120);
    expect(payload.isDemo).toBe(true);
  });

  it('TC-AI-002: penjelasan templat tersedia tanpa AI', async () => {
    const out = await createExplanation(hasil(), null);
    expect(out.fallback).toBe(true);
    expect(out.provider).toBe('templat');
    expect(out.general).toContain('Alfa');
    expect(out.technical.length).toBeGreaterThan(10);
  });

  it('TC-AI-003: keluaran dengan angka asing ditolak', () => {
    const payload = buildEvidencePayload(hasil());
    const problems = validateExplanation('Jumlah usaha di Alfa mencapai 9999 unit.', payload);
    expect(problems.length).toBeGreaterThan(0);
  });

  it('TC-AI-004: keluaran dengan angka yang ada pada payload diterima', () => {
    const payload = buildEvidencePayload(hasil());
    const problems = validateExplanation('Alfa mencatat 120 satuan pada periode 2023.', payload);
    expect(problems).toEqual([]);
  });

  it('TC-AI-005: klaim terlarang ditolak', () => {
    const payload = buildEvidencePayload(hasil());
    const problems = validateExplanation('Investasi ini pasti untung.', payload);
    expect(problems.some((p) => p.includes('terlarang'))).toBe(true);
  });

  it('TC-AI-006: kegagalan provider tidak menggagalkan analisis', async () => {
    const gagal: ExplanationProvider = {
      name: 'gagal',
      explain: async () => {
        throw new Error('timeout');
      },
    };
    const out = await createExplanation(hasil(), gagal);
    expect(out.fallback).toBe(true);
    expect(out.general).toContain('Alfa');
  });

  it('TC-AI-007: keluaran tak valid memakai fallback', async () => {
    const AIC: ExplanationProvider = {
      name: 'ai-uji',
      explain: async () => 'Omzet diperkirakan 5.000.000 rupiah per bulan.',
    };
    const out = await createExplanation(hasil(), AIC);
    expect(out.fallback).toBe(true);
    expect(out.provider).toBe('templat');
    expect(out.label).toContain('ditolak');
  });

  it('TC-AI-008: keluaran valid dari provider dipakai apa adanya', async () => {
    const baik: ExplanationProvider = {
      name: 'ai-uji',
      explain: async (payload) =>
        `Wilayah ${payload.regions.map((r) => r.name).join(' dan ')} dibandingkan pada data 2023.`,
    };
    const out = await createExplanation(hasil(), baik);
    expect(out.fallback).toBe(false);
    expect(out.provider).toBe('ai-uji');
    expect(out.label).toContain('AI');
  });

  it('TC-AI-009: templat tidak menjanjikan hasil bisnis', async () => {
    const provider = new TemplateProvider();
    const payload = buildEvidencePayload(hasil());
    const text = await provider.explain(payload, 'general');
    expect(text.toLowerCase()).not.toContain('pasti untung');
    expect(text.toLowerCase()).not.toContain('menjamin');
  });
});
