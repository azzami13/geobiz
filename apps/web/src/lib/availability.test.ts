import { describe, expect, it } from 'vitest';
import type { IndicatorDefinition, IndicatorValue, Region } from '@geobiz/domain';
import { computeAvailability } from './availability';

const region: Region = { code: 'TST-X', name: 'X (demo)', geoLevel: 'REGENCY_CITY' };

const def = (id: string, inputs?: string[]): IndicatorDefinition => ({
  id,
  nameId: id,
  unit: 'u',
  kind: inputs ? 'DERIVED' : 'RAW',
  ...(inputs ? { formula: 'DENSITY' as const, inputs } : {}),
  geoLevels: ['REGENCY_CITY'],
  requiredForScoring: false,
  maxAgeYears: null,
  periodToleranceYears: 0,
  minCompleteness: null,
});

const val = (
  indicatorId: string,
  value: number | null,
  status: IndicatorValue['status'],
): IndicatorValue => ({
  regionCode: 'TST-X',
  indicatorId,
  value,
  unit: 'u',
  referencePeriod: '2023',
  status,
  datasetCode: 'DS',
});

const defs = [def('A'), def('B'), def('A_PER_B', ['A', 'B'])];
const run = (values: IndicatorValue[]) =>
  computeAvailability([region], defs, values, new Set(), 2025)[0];

describe('computeAvailability', () => {
  it('menghitung indikator turunan sebagai tersedia bila semua masukannya tersedia', () => {
    expect(run([val('A', 10, 'VALID'), val('B', 5, 'VALID')])).toMatchObject({
      available: 3,
      expected: 3,
      level: 'lengkap',
    });
  });

  it('nol yang sah tetap dihitung tersedia', () => {
    expect(run([val('A', 0, 'ZERO'), val('B', 5, 'VALID')])).toMatchObject({ level: 'lengkap' });
  });

  it('masukan yang hilang membuat indikator turunannya ikut tidak tersedia', () => {
    expect(run([val('A', null, 'MISSING'), val('B', 5, 'VALID')])).toMatchObject({
      available: 1,
      expected: 3,
      level: 'sebagian',
    });
  });

  it('indikator turunan dengan pembagi nol tidak dihitung tersedia', () => {
    expect(run([val('A', 10, 'VALID'), val('B', 0, 'ZERO')])).toMatchObject({
      available: 2,
      level: 'sebagian',
    });
  });

  it('nilai yang melewati batas kesegaran tidak dihitung tersedia', () => {
    const stale = defs.map((d) => (d.id === 'A' ? { ...d, maxAgeYears: 1 } : d));
    const values = [val('A', 10, 'VALID'), val('B', 5, 'VALID')];
    expect(computeAvailability([region], stale, values, new Set(), 2025)[0]?.level).toBe(
      'sebagian',
    );
  });

  it('wilayah tanpa nilai ditandai tidak ada data', () => {
    expect(run([])).toMatchObject({ available: 0, level: 'tidak_ada' });
  });
});
