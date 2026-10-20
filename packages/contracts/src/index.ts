import { z } from 'zod';

/** Batas jumlah wilayah per analisis. Nilai awal [T]: OQ-17. */
export const MAX_REGIONS = 5;
export const MIN_REGIONS = 2;

export const SCENARIOS = ['cafe_restaurant'] as const;

export const GeoLevelSchema = z.enum(['PROVINCE', 'REGENCY_CITY', 'DISTRICT', 'VILLAGE']);

export const AnalysisRequestSchema = z.object({
  scenario: z.enum(SCENARIOS),
  geoLevel: GeoLevelSchema,
  // Jumlah diperiksa di use case agar galat memakai kode ERR-102/103 (SRS 8).
  regionCodes: z
    .array(z.string().min(1).max(40))
    .max(50)
    .transform((codes) => [...new Set(codes)]),
});
export type AnalysisRequest = z.infer<typeof AnalysisRequestSchema>;

export const ERROR_CODES = [
  'ERR-001', // permintaan tidak valid (skema)
  'ERR-101', // wilayah tidak dikenal
  'ERR-102', // kurang dari 2 wilayah
  'ERR-103', // melebihi batas wilayah
  'ERR-201', // indikator wajib MISSING
  'ERR-202', // periode tidak sebanding
  'ERR-203', // dataset ditolak/perlu perbaikan
  'ERR-204', // nilai STALE
  'ERR-301', // AI tidak tersedia/timeout
  'ERR-302', // keluaran AI gagal validasi
  'ERR-401', // lisensi membatasi ekspor
  'ERR-404', // sumber daya tidak ditemukan
  'ERR-501', // pembuatan PDF gagal
  'ERR-601', // prospek bukan milik pengguna
  'ERR-701', // impor gagal validasi skema
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

export interface ApiError {
  error: { code: ErrorCode; message: string; details?: unknown };
}

/** Status nilai indikator (SRS 3.1). Cerminan dari domain; dipakai UI dan ekspor. */
export const VALUE_STATUSES = [
  'VALID',
  'ZERO',
  'MISSING',
  'NOT_APPLICABLE',
  'STALE',
  'INVALID',
] as const;
export type ValueStatusDto = (typeof VALUE_STATUSES)[number];

/** Status audit dataset (SRS FR-C05). */
export const AUDIT_STATUSES = ['PENDING', 'ACCEPTED', 'CONDITIONAL', 'NEEDS_FIX', 'REJECTED'] as const;
export type AuditStatusDto = (typeof AUDIT_STATUSES)[number];

/** Status prospek (SRS FR-G04). Daftar tertutup; nilai lain ditolak. */
export const PROSPECT_STATUSES = ['BARU', 'DIPERTIMBANGKAN', 'SURVEI', 'DITOLAK', 'DIPILIH'] as const;
export type ProspectStatus = (typeof PROSPECT_STATUSES)[number];

export const ProspectStatusSchema = z.enum(PROSPECT_STATUSES);

export const ProspectNoteSchema = z.object({
  id: z.string().min(1),
  body: z.string().min(1).max(2000),
  createdAt: z.string().min(1),
});
export type ProspectNote = z.infer<typeof ProspectNoteSchema>;

export const ProspectSchema = z.object({
  id: z.string().min(1),
  ownerId: z.string().min(1),
  title: z.string().min(1).max(120),
  status: ProspectStatusSchema,
  analysisId: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  notes: z.array(ProspectNoteSchema),
});
export type Prospect = z.infer<typeof ProspectSchema>;

export const CreateProspectSchema = z.object({
  analysisId: z.string().min(1),
  title: z.string().min(1).max(120),
});
export type CreateProspectRequest = z.infer<typeof CreateProspectSchema>;

export const UpdateProspectSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  status: ProspectStatusSchema.optional(),
});
export type UpdateProspectRequest = z.infer<typeof UpdateProspectSchema>;

export const CreateNoteSchema = z.object({
  body: z.string().min(1).max(2000),
});
export type CreateNoteRequest = z.infer<typeof CreateNoteSchema>;

/** Permintaan masuk. Metode [T: OQ-05]; prototipe memakai email + kata sandi. */
export const LoginSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(8).max(200),
});
export type LoginRequest = z.infer<typeof LoginSchema>;

export const RegisterSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email().max(160),
  password: z.string().min(8).max(200),
});
export type RegisterRequest = z.infer<typeof RegisterSchema>;

/**
 * Payload bukti untuk penjelasan (SRS FR-E01). Hanya berisi angka dan konteks yang
 * sudah ada pada hasil kanonis; tidak memuat data pribadi pengguna.
 */
export const EvidencePayloadSchema = z.object({
  scenario: z.string(),
  status: z.enum(['SCORED', 'COMPARED_ONLY', 'CANNOT_ASSESS']),
  regions: z.array(
    z.object({
      code: z.string(),
      name: z.string(),
      values: z.array(
        z.object({
          indicatorId: z.string(),
          indicatorName: z.string(),
          value: z.number().nullable(),
          unit: z.string(),
          referencePeriod: z.string(),
          status: z.enum(VALUE_STATUSES),
        }),
      ),
    }),
  ),
  reasons: z.array(z.string()),
  limitations: z.array(z.string()),
  isDemo: z.boolean(),
  methodVersion: z.string().nullable(),
});
export type EvidencePayload = z.infer<typeof EvidencePayloadSchema>;

export const ExplanationSchema = z.object({
  general: z.string(),
  technical: z.string(),
  provider: z.string(),
  /** true bila penjelasan memakai templat karena AI tidak tersedia atau gagal validasi. */
  fallback: z.boolean(),
  label: z.string(),
});
export type Explanation = z.infer<typeof ExplanationSchema>;
