export type ValueStatus = 'VALID' | 'ZERO' | 'MISSING' | 'NOT_APPLICABLE' | 'STALE' | 'INVALID';

/** Hanya status ini yang boleh ikut dihitung (SRS 3.1). */
export const COUNTABLE_STATUSES: ReadonlySet<ValueStatus> = new Set<ValueStatus>(['VALID', 'ZERO']);

export type GeoLevel = 'PROVINCE' | 'REGENCY_CITY' | 'DISTRICT' | 'VILLAGE';
export type AuditStatus = 'PENDING' | 'ACCEPTED' | 'CONDITIONAL' | 'NEEDS_FIX' | 'REJECTED';
export type SourceKind =
  'OFFICIAL_STAT' | 'OFFICIAL_OPEN_DATA' | 'OFFICIAL_GEOSPATIAL' | 'PUBLIC_VERIFIED' | 'DEMO';

/** Kode alasan ketidaklayakan (SRS Lampiran A). */
export type ReasonCode =
  | 'TINGKAT_BERBEDA'
  | 'DEFINISI_BERBEDA'
  | 'PERIODE_BERBEDA'
  | 'SUMBER_BERBEDA'
  | 'NILAI_TIDAK_LENGKAP'
  | 'INDIKATOR_STALE'
  | 'DATASET_TIDAK_LOLOS_AUDIT'
  | 'KELENGKAPAN_DI_BAWAH_AMBANG'
  | 'WILAYAH_KURANG_DARI_DUA'
  | 'METODE_TIDAK_AKTIF'
  | 'DATA_DEMO';

export type AnalysisStatus = 'SCORED' | 'COMPARED_ONLY' | 'CANNOT_ASSESS';
export type AnalysisMode = 'STANDARD' | 'EXPLORATORY';

export interface Region {
  code: string;
  name: string;
  geoLevel: GeoLevel;
}

export interface DatasetInfo {
  code: string;
  title: string;
  publisher: string;
  sourceKind: SourceKind;
  auditStatus: AuditStatus;
  /** Periode referensi data (bukan tanggal publikasi/akses). */
  referencePeriod: string;
  publishedAt?: string;
  accessedAt: string;
  license: string;
  attribution: string;
  limitations?: string;
}

export interface IndicatorDefinition {
  id: string;
  nameId: string;
  unit: string;
  kind: 'RAW' | 'DERIVED';
  /** Hanya untuk DERIVED: urutan masukan sesuai formula. */
  inputs?: readonly string[];
  formula?: 'DENSITY' | 'PER_10K';
  geoLevels: readonly GeoLevel[];
  /** Indikator wajib untuk kelayakan skor. Nilai final [T]: OQ-03. */
  requiredForScoring: boolean;
  /** Batas kesegaran dalam tahun [T]: OQ-14. null = tanpa batas. */
  maxAgeYears: number | null;
  /** Toleransi selisih periode antarwilayah dalam tahun [T]: OQ-14. */
  periodToleranceYears: number;
  /** Ambang kelengkapan minimum 0..1 [T]: OQ-03. null = belum ditetapkan. */
  minCompleteness: number | null;
  limitation?: string;
}

export interface IndicatorValue {
  regionCode: string;
  indicatorId: string;
  /** null bila status bukan VALID/ZERO. Tidak pernah diganti 0 (FR-D07). */
  value: number | null;
  unit: string;
  referencePeriod: string;
  status: ValueStatus;
  /** Kode dataset; gabungan masukan memakai '+'. Kosong bila data tidak ada. */
  datasetCode: string;
  note?: string;
}

export interface RegionScore {
  regionCode: string;
  score: number;
  category: string;
  rank: number;
}

export type Evaluator = (
  cells: readonly IndicatorValue[],
  regions: readonly Region[],
) => RegionScore[];

export interface ScoringMethod {
  id: string;
  version: string;
  status: 'DRAFT' | 'ACTIVE' | 'RETIRED';
  /** Metode ACTIVE tanpa evaluator dianggap tidak aktif. Rumus final menunggu G-2. */
  evaluator?: Evaluator | null;
  /**
   * Parameter metode sebagai data, bukan kode (SDD 5.4). Bentuknya mengikuti
   * `ScoringMethodSpec`; hanya kunci yang dikenal yang dipakai.
   */
  params?: Record<string, unknown>;
}

export interface AnalysisInput {
  scenario: string;
  regions: readonly Region[];
  definitions: readonly IndicatorDefinition[];
  /** Nilai mentah (RAW) dari repositori. Nilai turunan dihitung di domain. */
  values: readonly IndicatorValue[];
  datasets: readonly DatasetInfo[];
  method: ScoringMethod | null;
  /** Tahun acuan kesegaran, diberikan pemanggil agar domain tetap deterministik. */
  asOfYear: number;
}

export interface Completeness {
  numerator: number;
  denominator: number;
}

export interface IndicatorComparability {
  indicatorId: string;
  comparable: boolean;
  reasons: ReasonCode[];
  completeness: Completeness;
}

export interface EligibilityResult {
  eligible: boolean;
  reasons: ReasonCode[];
}

export interface MissingInfo {
  regionCode: string;
  indicatorId: string;
  status: ValueStatus;
  note?: string;
}

/** Satu butir faktor, diturunkan dari aturan metode (FR-D06). */
export interface FactorEntry {
  regionCode: string;
  indicatorId: string;
  value?: number | null;
  unit?: string;
  referencePeriod?: string;
  /** Nilai ternormalisasi 0..100, hanya untuk faktor pendukung/pembatas. */
  normalized?: number;
  status?: ValueStatus;
  note?: string;
}

export interface AnalysisFactors {
  supporting: FactorEntry[];
  limiting: FactorEntry[];
  missing: FactorEntry[];
}

export interface AnalysisResult {
  schemaVersion: 1;
  scenario: string;
  status: AnalysisStatus;
  /** null bila wilayah bercampur tingkat. */
  geoLevel: GeoLevel | null;
  regions: Region[];
  indicators: Array<
    Pick<
      IndicatorDefinition,
      'id' | 'nameId' | 'unit' | 'kind' | 'requiredForScoring' | 'limitation'
    >
  >;
  cells: IndicatorValue[];
  comparability: IndicatorComparability[];
  /** Indikator yang lolos keterbandingan (isi mode terstandar). */
  standardIndicatorIds: string[];
  eligibility: EligibilityResult;
  missingInfo: MissingInfo[];
  datasets: DatasetInfo[];
  /** Null bila belum dinilai. Tidak pernah berisi skor saat tidak layak. */
  scores: RegionScore[] | null;
  /** Faktor pendukung, pembatas, dan informasi belum tersedia. Null bila belum dinilai. */
  factors: AnalysisFactors | null;
  method: { id: string; version: string } | null;
  isDemo: boolean;
  inputHash: string;
}
