// DATA DEMO (sintetis). Seluruh wilayah, angka, dan koordinat adalah fiktif.
// Koordinat sengaja diletakkan di dekat (0,0) agar tidak tertukar dengan wilayah nyata (DM-02).
import type { DatasetInfo, IndicatorDefinition, IndicatorValue, Region } from '@geobiz/domain';
import type { DataRepository, RegionFeatureCollection } from './repository';

export const DEMO_SCENARIO = 'cafe_restaurant';

const REGENCY: Region['geoLevel'] = 'REGENCY_CITY';

export const DEMO_REGIONS: Region[] = [
  { code: 'TST-A1', name: 'Alfa (demo)', geoLevel: REGENCY },
  { code: 'TST-B1', name: 'Bravo (demo)', geoLevel: REGENCY },
  { code: 'TST-C1', name: 'Charlie (demo)', geoLevel: REGENCY },
  { code: 'TST-D1', name: 'Delta (demo)', geoLevel: REGENCY },
  { code: 'TST-E1', name: 'Echo (demo)', geoLevel: REGENCY },
  { code: 'TST-F1', name: 'Foxtrot (demo)', geoLevel: REGENCY },
  { code: 'TST-G1', name: 'Golf (demo)', geoLevel: REGENCY },
  { code: 'TST-H1', name: 'Hotel (demo)', geoLevel: REGENCY },
  { code: 'TST-A1-K1', name: 'Kecamatan Alfa-1 (demo)', geoLevel: 'DISTRICT' },
];

export const DEMO_DEFINITIONS: IndicatorDefinition[] = [
  {
    id: 'IND_POP_TOTAL',
    nameId: 'Jumlah penduduk',
    unit: 'jiwa',
    kind: 'RAW',
    geoLevels: [REGENCY],
    requiredForScoring: true,
    maxAgeYears: 4,
    periodToleranceYears: 0,
    minCompleteness: null,
    limitation: 'Jumlah penduduk tidak otomatis menunjukkan daya beli.',
  },
  {
    id: 'IND_AREA_KM2',
    nameId: 'Luas wilayah',
    unit: 'km2',
    kind: 'RAW',
    geoLevels: [REGENCY],
    requiredForScoring: false,
    maxAgeYears: null,
    periodToleranceYears: 0,
    minCompleteness: null,
  },
  {
    id: 'IND_POP_DENSITY',
    nameId: 'Kepadatan penduduk',
    unit: 'jiwa/km2',
    kind: 'DERIVED',
    formula: 'DENSITY',
    inputs: ['IND_POP_TOTAL', 'IND_AREA_KM2'],
    geoLevels: [REGENCY],
    requiredForScoring: true,
    maxAgeYears: 4,
    periodToleranceYears: 0,
    minCompleteness: null,
  },
  {
    id: 'IND_FNB_COUNT',
    nameId: 'Jumlah usaha makan-minum tercatat',
    unit: 'usaha',
    kind: 'RAW',
    geoLevels: [REGENCY],
    requiredForScoring: true,
    maxAgeYears: 4,
    periodToleranceYears: 0,
    minCompleteness: null,
    limitation:
      'Hanya usaha yang tercatat pada sumber. Jumlah tinggi bisa berarti persaingan ketat sekaligus permintaan terkonsentrasi.',
  },
  {
    id: 'IND_FNB_PER_10K',
    nameId: 'Usaha makan-minum per 10.000 penduduk',
    unit: 'usaha/10.000 jiwa',
    kind: 'DERIVED',
    formula: 'PER_10K',
    inputs: ['IND_FNB_COUNT', 'IND_POP_TOTAL'],
    geoLevels: [REGENCY],
    requiredForScoring: true,
    maxAgeYears: 4,
    periodToleranceYears: 0,
    minCompleteness: null,
  },
];

const demoDataset = (
  code: string,
  title: string,
  over: Partial<DatasetInfo> = {},
): DatasetInfo => ({
  code,
  title,
  publisher: 'Data contoh GeoBiz Radar',
  sourceKind: 'DEMO',
  auditStatus: 'ACCEPTED',
  referencePeriod: '2023',
  accessedAt: '2026-10-20',
  license: 'Sintetis, bebas dipakai untuk pengujian',
  attribution: 'Data contoh GeoBiz Radar (fiktif)',
  ...over,
});

export const DEMO_DATASETS: DatasetInfo[] = [
  demoDataset('DEMO-POP', 'Jumlah penduduk (contoh)'),
  demoDataset('DEMO-AREA', 'Luas wilayah (contoh)'),
  demoDataset('DEMO-FNB', 'Jumlah usaha makan-minum (contoh)', {
    auditStatus: 'CONDITIONAL',
    limitations: 'Contoh: cakupan usaha tidak dijamin lengkap.',
  }),
  demoDataset('DEMO-FNB-X', 'Jumlah usaha makan-minum, sumber lain (contoh)', {
    auditStatus: 'PENDING',
    limitations: 'Contoh: sumber ini belum diaudit.',
  }),
];

const raw = (
  regionCode: string,
  indicatorId: string,
  value: number,
  datasetCode: string,
  referencePeriod = '2023',
): IndicatorValue => {
  const def = DEMO_DEFINITIONS.find((d) => d.id === indicatorId);
  return {
    regionCode,
    indicatorId,
    value,
    unit: def?.unit ?? '',
    referencePeriod,
    status: value === 0 ? 'ZERO' : 'VALID',
    datasetCode,
  };
};

const POP: Array<[string, number, string?]> = [
  ['TST-A1', 480000],
  ['TST-B1', 310000],
  ['TST-C1', 720000],
  ['TST-D1', 150000],
  ['TST-E1', 260000, '2021'], // periode lebih lama
  ['TST-F1', 390000],
  ['TST-G1', 90000],
  ['TST-H1', 205000],
];
const AREA: Array<[string, number]> = [
  ['TST-A1', 420],
  ['TST-B1', 610],
  ['TST-C1', 330],
  ['TST-D1', 1250],
  ['TST-E1', 700],
  ['TST-F1', 520],
  ['TST-G1', 840],
  ['TST-H1', 380],
];
// TST-F1 sengaja tidak punya baris (MISSING). TST-G1 bernilai nol yang sah. TST-H1 dari sumber belum diaudit.
const FNB: Array<[string, number, string]> = [
  ['TST-A1', 1240, 'DEMO-FNB'],
  ['TST-B1', 620, 'DEMO-FNB'],
  ['TST-C1', 2310, 'DEMO-FNB'],
  ['TST-D1', 180, 'DEMO-FNB'],
  ['TST-E1', 450, 'DEMO-FNB'],
  ['TST-G1', 0, 'DEMO-FNB'],
  ['TST-H1', 300, 'DEMO-FNB-X'],
];

export const DEMO_VALUES: IndicatorValue[] = [
  ...POP.map(([c, v, p]) => raw(c, 'IND_POP_TOTAL', v, 'DEMO-POP', p)),
  ...AREA.map(([c, v]) => raw(c, 'IND_AREA_KM2', v, 'DEMO-AREA')),
  ...FNB.map(([c, v, d]) => raw(c, 'IND_FNB_COUNT', v, d)),
];

/** Contoh pilihan untuk mencoba tiap perilaku kelayakan di UI. */
export const DEMO_PRESETS = [
  {
    id: 'sebanding',
    title: 'Empat wilayah sebanding',
    codes: ['TST-A1', 'TST-B1', 'TST-C1', 'TST-D1'],
    expect:
      'Dapat dibandingkan. Skor belum tersedia karena metode belum aktif dan data masih contoh.',
  },
  {
    id: 'periode',
    title: 'Periode data berbeda',
    codes: ['TST-A1', 'TST-B1', 'TST-E1'],
    expect: 'Tidak dapat dinilai: periode dan kesegaran data berbeda.',
  },
  {
    id: 'hilang-vs-nol',
    title: 'Data hilang dan nilai nol',
    codes: ['TST-A1', 'TST-F1', 'TST-G1'],
    expect: 'Foxtrot tidak tersedia, Golf bernilai nol yang sah: keduanya tampil berbeda.',
  },
  {
    id: 'sumber',
    title: 'Sumber belum diaudit',
    codes: ['TST-A1', 'TST-B1', 'TST-H1'],
    expect: 'Tidak dapat dinilai: sumber berbeda dan belum lolos audit.',
  },
] as const;

// Peta kisi sederhana di sekitar (0,0). Setiap sel 0,2 derajat dengan celah.
const CELL = 0.2;
const GAP = 0.02;
const square = (col: number, row: number, size = CELL): number[][][] => {
  const x0 = col * (CELL + GAP);
  const y0 = -row * (CELL + GAP);
  return [
    [
      [x0, y0],
      [x0 + size, y0],
      [x0 + size, y0 - size],
      [x0, y0 - size],
      [x0, y0],
    ],
  ];
};

export const DEMO_GEOJSON: RegionFeatureCollection = {
  type: 'FeatureCollection',
  features: [
    ...DEMO_REGIONS.filter((r) => r.geoLevel === REGENCY).map((r, i) => ({
      type: 'Feature' as const,
      properties: { code: r.code, name: r.name, geoLevel: r.geoLevel },
      geometry: { type: 'Polygon' as const, coordinates: square(i % 4, Math.floor(i / 4)) },
    })),
    ...DEMO_REGIONS.filter((r) => r.geoLevel === 'DISTRICT').map((r) => ({
      type: 'Feature' as const,
      properties: { code: r.code, name: r.name, geoLevel: r.geoLevel },
      geometry: { type: 'Polygon' as const, coordinates: square(0, 2.2, 0.1) },
    })),
  ],
};

export class InMemoryDemoRepository implements DataRepository {
  async listRegions() {
    return DEMO_REGIONS;
  }
  async listDefinitions(scenario: string) {
    return scenario === DEMO_SCENARIO ? DEMO_DEFINITIONS : [];
  }
  async listDatasets() {
    return DEMO_DATASETS;
  }
  async getValues(regionCodes: readonly string[]) {
    const wanted = new Set(regionCodes);
    return DEMO_VALUES.filter((v) => wanted.has(v.regionCode));
  }
}
