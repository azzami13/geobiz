import { periodYear } from './periods';
import type {
  IndicatorComparability,
  IndicatorDefinition,
  IndicatorValue,
  ReasonCode,
  Region,
} from './types';
import { COUNTABLE_STATUSES } from './types';

export const REASON_ORDER: readonly ReasonCode[] = [
  'WILAYAH_KURANG_DARI_DUA',
  'TINGKAT_BERBEDA',
  'DEFINISI_BERBEDA',
  'PERIODE_BERBEDA',
  'SUMBER_BERBEDA',
  'NILAI_TIDAK_LENGKAP',
  'INDIKATOR_STALE',
  'DATASET_TIDAK_LOLOS_AUDIT',
  'KELENGKAPAN_DI_BAWAH_AMBANG',
  'METODE_TIDAK_AKTIF',
  'DATA_DEMO',
];

export function sortReasons(reasons: Iterable<ReasonCode>): ReasonCode[] {
  const set = new Set(reasons);
  return REASON_ORDER.filter((r) => set.has(r));
}

/**
 * Keterbandingan per indikator (SRS BR-01 s.d. BR-05).
 * Mengembalikan alasan yang tersusun stabil agar hasil dapat direproduksi.
 */
export function checkComparability(
  regions: readonly Region[],
  definitions: readonly IndicatorDefinition[],
  cells: readonly IndicatorValue[],
): IndicatorComparability[] {
  const levels = new Set(regions.map((r) => r.geoLevel));

  return [...definitions]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((def) => {
      const own = cells.filter((c) => c.indicatorId === def.id);
      const reasons = new Set<ReasonCode>();

      if (levels.size > 1) reasons.add('TINGKAT_BERBEDA'); // BR-01
      if (own.some((c) => COUNTABLE_STATUSES.has(c.status) && c.unit !== def.unit)) {
        reasons.add('DEFINISI_BERBEDA'); // BR-02
      }

      const years = own
        .filter((c) => c.status !== 'MISSING' && c.status !== 'NOT_APPLICABLE')
        .map((c) => periodYear(c.referencePeriod))
        .filter((y): y is number => y !== null);
      if (years.length > 1 && Math.max(...years) - Math.min(...years) > def.periodToleranceYears) {
        reasons.add('PERIODE_BERBEDA'); // BR-03
      }

      const sources = new Set(own.map((c) => c.datasetCode).filter((c) => c !== ''));
      if (sources.size > 1) reasons.add('SUMBER_BERBEDA'); // BR-04

      if (own.some((c) => ['MISSING', 'INVALID', 'NOT_APPLICABLE'].includes(c.status))) {
        reasons.add('NILAI_TIDAK_LENGKAP'); // BR-05
      }
      if (own.some((c) => c.status === 'STALE')) reasons.add('INDIKATOR_STALE'); // BR-08

      // Kelengkapan dihitung per wilayah unik (BR-06): sebuah wilayah terisi bila
      // punya nilai countable dan tidak punya baris lain yang tidak countable.
      const byRegion = new Map<string, { countable: boolean; blocked: boolean }>();
      for (const c of own) {
        const entry = byRegion.get(c.regionCode) ?? { countable: false, blocked: false };
        if (COUNTABLE_STATUSES.has(c.status)) entry.countable = true;
        else entry.blocked = true;
        byRegion.set(c.regionCode, entry);
      }
      const numerator = [...byRegion.values()].filter((v) => v.countable && !v.blocked).length;
      return {
        indicatorId: def.id,
        comparable: reasons.size === 0,
        reasons: sortReasons(reasons),
        completeness: { numerator, denominator: regions.length },
      };
    });
}
