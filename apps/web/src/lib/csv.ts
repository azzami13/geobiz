import type { StoredAnalysis } from './store';

const FORMULA_START = /^[=+\-@\t\r]/;

/** Netralisasi injeksi rumus spreadsheet (TC-RPT-006) dan pengutipan sel. */
export function csvCell(raw: string): string {
  const safe = FORMULA_START.test(raw) ? `'${raw}` : raw;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/**
 * CSV dari hasil kanonis (BR-14). Metadata ada di setiap baris agar berkas tetap utuh bila disalin
 * sebagian (format metadata final: OQ-12). UTF-8 dengan BOM agar terbaca benar di spreadsheet.
 */
export function analysisToCsv(entry: StoredAnalysis): string {
  const { result } = entry;
  const regionName = new Map(result.regions.map((r) => [r.code, r.name]));
  const indicatorName = new Map(result.indicators.map((i) => [i.id, i.nameId]));
  const method = result.method ? `${result.method.id}@${result.method.version}` : 'belum-aktif';

  const header = [
    'analisis_id',
    'wilayah_kode',
    'wilayah',
    'indikator_id',
    'indikator',
    'nilai',
    'satuan',
    'periode',
    'status_nilai',
    'sumber_dataset',
    'status_analisis',
    'metode',
    'data_demo',
    'sidik_masukan',
  ];
  const rows = result.cells.map((c) =>
    [
      entry.id,
      c.regionCode,
      regionName.get(c.regionCode) ?? '',
      c.indicatorId,
      indicatorName.get(c.indicatorId) ?? '',
      c.value === null ? '' : String(c.value),
      c.unit,
      c.referencePeriod,
      c.status,
      c.datasetCode,
      result.status,
      method,
      result.isDemo ? 'ya' : 'tidak',
      result.inputHash,
    ]
      .map(csvCell)
      .join(','),
  );
  return `\uFEFF${[header.join(','), ...rows].join('\r\n')}\r\n`;
}
