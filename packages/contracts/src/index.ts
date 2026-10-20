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
  'ERR-404', // sumber daya tidak ditemukan
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

export interface ApiError {
  error: { code: ErrorCode; message: string; details?: unknown };
}
