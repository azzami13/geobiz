import type { ExplanationProvider } from './explanation';

/**
 * Adapter penyedia AI (SDD ADR-12). Aktif hanya bila AI_PROVIDER diisi; defaultnya
 * kosong sehingga analisis berjalan tanpa layanan luar dan biaya Rp0 (NFR-M04).
 *
 * Provider yang tersedia saat ini: `none` (default) dan `echo` (pengujian lokal).
 */
export function resolveProvider(): ExplanationProvider | null {
  const name = (process.env.AI_PROVIDER ?? '').trim().toLowerCase();
  if (name === '' || name === 'none') return null;

  if (name === 'echo') {
    // Penyedia uji: mengembalikan ringkasan deterministik dari payload tanpa layanan luar.
    return {
      name: 'echo',
      async explain(payload, audience) {
        const names = payload.regions.map((r) => r.name).join(', ');
        if (audience === 'technical') {
          return `Skenario ${payload.scenario}; status ${payload.status}; wilayah ${names}.`;
        }
        return `Perbandingan mencakup ${names}.`;
      },
    };
  }

  // Provider lain belum dikonfigurasi pada MVP (OQ-09 masih terbuka).
  return null;
}
