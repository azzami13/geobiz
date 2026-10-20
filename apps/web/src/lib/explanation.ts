import type { EvidencePayload, Explanation } from '@geobiz/contracts';
import { EvidencePayloadSchema } from '@geobiz/contracts';
import type { AnalysisResult } from '@geobiz/domain';
import { REASON_TEXT } from './reason-text';

/**
 * Subsistem penjelasan (SRS FR-E01..FR-E08, SDD 8).
 *
 * Aturan yang tidak bisa ditawar: AI tidak menghitung skor dan tidak mengarang angka.
 * Provider hanya menerima payload bukti terstruktur, dan keluarannya divalidasi:
 * setiap angka dan nama wilayah dalam teks harus ada di payload. Kalau gagal, teks
 * dibuang dan penjelasan templat dipakai (ERR-301/ERR-302).
 */

export interface ExplanationProvider {
  name: string;
  explain(
    payload: EvidencePayload,
    audience: 'general' | 'technical',
    signal: AbortSignal,
  ): Promise<string>;
}

/** Kata yang dilarang muncul pada penjelasan: klaim prediksi atau jaminan hasil. */
const FORBIDDEN = [
  'menjamin',
  'pasti untung',
  'pasti untuk',
  'dipastikan untung',
  'prediksi omzet',
  'prediksi laba',
  'prediksi keuntungan',
  'akan pasti',
  'autoUntung',
];

/** Membentuk payload bukti dari hasil kanonis (FR-E01). Tidak memuat data pribadi (NFR-S06). */
export function buildEvidencePayload(result: AnalysisResult): EvidencePayload {
  const payload: EvidencePayload = {
    scenario: result.scenario,
    status: result.status,
    regions: result.regions.map((r) => ({
      code: r.code,
      name: r.name,
      values: result.indicators.map((ind) => {
        const cell = result.cells.find((c) => c.regionCode === r.code && c.indicatorId === ind.id);
        return {
          indicatorId: ind.id,
          indicatorName: ind.nameId,
          value: cell?.value ?? null,
          unit: cell?.unit ?? ind.unit,
          referencePeriod: cell?.referencePeriod ?? '',
          status: cell?.status ?? 'MISSING',
        };
      }),
    })),
    reasons: result.eligibility.reasons,
    limitations: result.indicators
      .map((i) => i.limitation)
      .filter((l): l is string => typeof l === 'string'),
    isDemo: result.isDemo,
    methodVersion: result.method ? `${result.method.id}@${result.method.version}` : null,
  };
  return EvidencePayloadSchema.parse(payload);
}

/** Penyedia bawaan: penjelasan berbasis templat, selalu tersedia, tanpa layanan luar. */
export class TemplateProvider implements ExplanationProvider {
  readonly name = 'templat';

  async explain(payload: EvidencePayload, audience: 'general' | 'technical'): Promise<string> {
    const names = payload.regions.map((r) => r.name);
    if (audience === 'technical') {
      const lines: string[] = [];
      lines.push(
        `Skenario ${payload.scenario}; status analisis ${payload.status}; metode ${payload.methodVersion ?? 'belum-aktif'}.`,
      );
      for (const region of payload.regions) {
        const parts = region.values.map((v) => {
          const nilai = v.value === null ? 'tidak tersedia' : `${v.value} ${v.unit}`;
          return `${v.indicatorName}=${nilai} (${v.status}, periode ${v.referencePeriod || 'tidak ada'})`;
        });
        lines.push(`${region.name}: ${parts.join('; ')}.`);
      }
      if (payload.reasons.length > 0) {
        lines.push(`Alasan kelayakan: ${payload.reasons.join(', ')}.`);
      }
      if (payload.limitations.length > 0) {
        lines.push(`Keterbatasan: ${payload.limitations.join(' ')}`);
      }
      return lines.join('\n');
    }

    const bagian: string[] = [];
    bagian.push(
      `Perbandingan ini melihat ${names.length} wilayah: ${names.join(', ')}. Data yang dipakai bertanggal ${payload.regions[0]?.values[0]?.referencePeriod || 'tidak jelas'}.`,
    );
    if (payload.reasons.length > 0) {
      const alasan = payload.reasons
        .map((code) => (REASON_TEXT[code as keyof typeof REASON_TEXT]?.text ?? code))
        .join(' ');
      bagian.push(`Skor belum ditampilkan. ${alasan}`);
    } else {
      bagian.push('Data wilayah terpilih saling sebanding, sehingga perbandingannya layak dibaca.');
    }
    bagian.push(
      'Angka-angka ini alat bantu penyaringan awal. Angka ini bukan prediksi omzet, keuntungan, atau keberhasilan usaha.',
    );
    return bagian.join(' ');
  }
}

/**
 * Pemeriksa keluaran (FR-E03, FR-E06). Mengembalikan daftar alasan penolakan;
 * daftar kosong berarti keluaran aman dipakai.
 */
export function validateExplanation(text: string, payload: EvidencePayload): string[] {
  const problems: string[] = [];

  const lower = text.toLowerCase();
  for (const word of FORBIDDEN) {
    if (lower.includes(word.toLowerCase())) {
      problems.push(`Memuat klaim terlarang: ${word}.`);
    }
  }

  // Semua angka dalam teks harus ada di payload.
  const allowedNumbers = new Set<string>();
  for (const region of payload.regions) {
    for (const value of region.values) {
      // Periode referensi juga angka yang sah disebut dalam penjelasan.
      if (value.referencePeriod) {
        allowedNumbers.add(value.referencePeriod);
        allowedNumbers.add(value.referencePeriod.slice(0, 4));
      }
      if (value.value === null) continue;
      allowedNumbers.add(String(value.value));
      allowedNumbers.add(String(Math.round(value.value)));
      allowedNumbers.add(value.value.toLocaleString('id-ID'));
    }
  }
  const numbers = text.match(/\d+(?:[.,]\d+)?/g) ?? [];
  for (const raw of numbers) {
    const plain = raw.replace(/\./g, '').replace(',', '.');
    const bare = raw.replace(/[.,]/g, '');
    if (
      allowedNumbers.has(raw) ||
      allowedNumbers.has(bare) ||
      allowedNumbers.has(plain) ||
      [...allowedNumbers].some((a) => a.replace(/[.,]/g, '') === bare)
    ) {
      continue;
    }
    problems.push(`Angka ${raw} tidak ada pada data.`);
  }

  // Nama wilayah yang disebut harus dikenal.
  const known = payload.regions.map((r) => r.name);
  const mentioned = payload.regions
    .filter((r) => text.includes(r.name))
    .map((r) => r.name);
  for (const name of mentioned) {
    if (!known.includes(name)) problems.push(`Wilayah ${name} tidak dikenal.`);
  }

  return problems;
}

/**
 * Membuat penjelasan dengan fallback. Kegagalan provider tidak menggagalkan analisis inti
 * (NFR-R01): hasilnya tetap penjelasan templat dengan penanda fallback.
 */
export async function createExplanation(
  result: AnalysisResult,
  provider: ExplanationProvider | null,
  signal?: AbortSignal,
): Promise<Explanation> {
  const payload = buildEvidencePayload(result);
  const fallbackProvider = new TemplateProvider();

  if (!provider) {
    return {
      general: await fallbackProvider.explain(payload, 'general'),
      technical: await fallbackProvider.explain(payload, 'technical'),
      provider: fallbackProvider.name,
      fallback: true,
      label: 'Penjelasan otomatis berbasis templat (AI tidak digunakan).',
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const onAbort = () => controller.abort();
    signal?.addEventListener('abort', onAbort);

    let general: string;
    let technical: string;
    try {
      general = await provider.explain(payload, 'general', controller.signal);
      technical = await provider.explain(payload, 'technical', controller.signal);
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
    }

    const problems = [...validateExplanation(general, payload), ...validateExplanation(technical, payload)];
    if (problems.length > 0) {
      return {
        general: await fallbackProvider.explain(payload, 'general'),
        technical: await fallbackProvider.explain(payload, 'technical'),
        provider: fallbackProvider.name,
        fallback: true,
        label: `Penjelasan otomatis berbasis templat (AI tidak digunakan). Keluaran AI ditolak: ${problems[0]}`,
      };
    }

    return {
      general,
      technical,
      provider: provider.name,
      fallback: false,
      label: 'Dibuat dengan bantuan AI dari hasil perhitungan di atas.',
    };
  } catch {
    return {
      general: await fallbackProvider.explain(payload, 'general'),
      technical: await fallbackProvider.explain(payload, 'technical'),
      provider: fallbackProvider.name,
      fallback: true,
      label: 'Penjelasan otomatis berbasis templat (AI tidak digunakan).',
    };
  }
}
