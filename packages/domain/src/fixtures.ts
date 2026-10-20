// Fixture uji (fiktif). Bukan data nyata dan tidak dipakai di produksi.
import type { DatasetInfo, IndicatorDefinition, IndicatorValue, Region } from './types';

export const defs: IndicatorDefinition[] = [
  {
    id: 'POP',
    nameId: 'Jumlah penduduk',
    unit: 'jiwa',
    kind: 'RAW',
    geoLevels: ['REGENCY_CITY'],
    requiredForScoring: true,
    maxAgeYears: 4,
    periodToleranceYears: 0,
    minCompleteness: null,
  },
  {
    id: 'AREA',
    nameId: 'Luas wilayah',
    unit: 'km2',
    kind: 'RAW',
    geoLevels: ['REGENCY_CITY'],
    requiredForScoring: false,
    maxAgeYears: null,
    periodToleranceYears: 0,
    minCompleteness: null,
  },
  {
    id: 'DENS',
    nameId: 'Kepadatan penduduk',
    unit: 'jiwa/km2',
    kind: 'DERIVED',
    formula: 'DENSITY',
    inputs: ['POP', 'AREA'],
    geoLevels: ['REGENCY_CITY'],
    requiredForScoring: true,
    maxAgeYears: 4,
    periodToleranceYears: 0,
    minCompleteness: null,
  },
  {
    id: 'FNB',
    nameId: 'Jumlah usaha makan-minum',
    unit: 'usaha',
    kind: 'RAW',
    geoLevels: ['REGENCY_CITY'],
    requiredForScoring: true,
    maxAgeYears: 4,
    periodToleranceYears: 0,
    minCompleteness: null,
  },
  {
    id: 'FNB10K',
    nameId: 'Usaha per 10.000 penduduk',
    unit: 'usaha/10.000 jiwa',
    kind: 'DERIVED',
    formula: 'PER_10K',
    inputs: ['FNB', 'POP'],
    geoLevels: ['REGENCY_CITY'],
    requiredForScoring: true,
    maxAgeYears: 4,
    periodToleranceYears: 0,
    minCompleteness: null,
  },
];

export const mkRegion = (code: string, geoLevel: Region['geoLevel'] = 'REGENCY_CITY'): Region => ({
  code,
  name: `Wilayah ${code}`,
  geoLevel,
});

export const mkDataset = (code: string, over: Partial<DatasetInfo> = {}): DatasetInfo => ({
  code,
  title: code,
  publisher: 'Uji',
  sourceKind: 'OFFICIAL_STAT',
  auditStatus: 'ACCEPTED',
  referencePeriod: '2023',
  accessedAt: '2026-10-20',
  license: 'uji',
  attribution: 'uji',
  ...over,
});

export const mkValue = (
  regionCode: string,
  indicatorId: string,
  value: number | null,
  over: Partial<IndicatorValue> = {},
): IndicatorValue => {
  const def = defs.find((d) => d.id === indicatorId);
  return {
    regionCode,
    indicatorId,
    value,
    unit: def?.unit ?? '',
    referencePeriod: '2023',
    status: value === null ? 'MISSING' : value === 0 ? 'ZERO' : 'VALID',
    datasetCode: indicatorId === 'FNB' ? 'DS-FNB' : indicatorId === 'AREA' ? 'DS-AREA' : 'DS-POP',
    ...over,
  };
};

export const datasets: DatasetInfo[] = [
  mkDataset('DS-POP'),
  mkDataset('DS-AREA'),
  mkDataset('DS-FNB', { auditStatus: 'CONDITIONAL' }),
];

/** Satu wilayah lengkap dengan nilai wajar. */
export const fullRegionValues = (code: string, pop = 100000, area = 100, fnb = 500) => [
  mkValue(code, 'POP', pop),
  mkValue(code, 'AREA', area),
  mkValue(code, 'FNB', fnb),
];
