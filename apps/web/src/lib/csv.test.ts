import { describe, expect, it } from 'vitest';
import { analysisToCsv, csvCell } from './csv';
import type { StoredAnalysis } from './store';

const entry: StoredAnalysis = {
  id: 'aaaaaaaabbbb-cccc-dddd-eeeeffff0000',
  createdAt: '2026-10-20T00:00:00.000Z',
  request: { scenario: 'cafe_restaurant', geoLevel: 'REGENCY_CITY', regionCodes: ['TST-A1'] },
  result: {
    schemaVersion: 1,
    scenario: 'cafe_restaurant',
    status: 'COMPARED_ONLY',
    geoLevel: 'REGENCY_CITY',
    regions: [{ code: 'TST-A1', name: 'Alfa (demo)', geoLevel: 'REGENCY_CITY' }],
    indicators: [
      { id: 'IND_A', nameId: 'Indikator A', unit: 'satuan', kind: 'RAW', requiredForScoring: true },
    ],
    cells: [
      {
        regionCode: 'TST-A1',
        indicatorId: 'IND_A',
        value: 100,
        unit: 'satuan',
        referencePeriod: '2023',
        status: 'VALID',
        datasetCode: 'DEMO-1',
      },
      {
        regionCode: 'TST-A1',
        indicatorId: 'IND_A',
        value: null,
        unit: 'satuan',
        referencePeriod: '',
        status: 'MISSING',
        datasetCode: '',
      },
    ],
    comparability: [],
    standardIndicatorIds: ['IND_A'],
    eligibility: { eligible: false, reasons: ['METODE_TIDAK_AKTIF'] },
    missingInfo: [],
    datasets: [],
    scores: null,
    factors: null,
    method: null,
    isDemo: true,
    inputHash: 'hash123',
  },
};

describe('ekspor CSV', () => {
  it('TC-RPT-010: berkas diawali BOM UTF-8', () => {
    expect(analysisToCsv(entry).charCodeAt(0)).toBe(0xfeff);
  });

  it('TC-RPT-011: header memuat versi metode, status analisis, dan label DEMO', () => {
    const csv = analysisToCsv(entry);
    expect(csv).toContain('metode');
    expect(csv).toContain('data_demo');
    expect(csv).toContain('status_analisis');
  });

  it('TC-RPT-012: nilai hilang ditulis kosong, bukan nol', () => {
    const csv = analysisToCsv(entry);
    expect(csv).toContain('MISSING');
    expect(csv).not.toMatch(/,0,satuan,,MISSING/);
  });

  it('TC-RPT-013: formula spreadsheet dinetralkan', () => {
    expect(csvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(csvCell('+1')).toBe("'+1");
    expect(csvCell('-2')).toBe("'-2");
    expect(csvCell('@x')).toBe("'@x");
  });

  it('TC-RPT-014: nilai berkoma dan petik diberi kutip', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('a"b')).toBe('"a""b"');
  });
});
