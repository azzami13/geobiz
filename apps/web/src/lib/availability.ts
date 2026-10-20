import type { IndicatorDefinition, IndicatorValue, Region } from '@geobiz/domain';
import { COUNTABLE_STATUSES } from '@geobiz/domain';

/**
 * Ketersediaan data per wilayah (SRS FR-A04): berapa indikator yang punya nilai layak
 * dibanding yang diharapkan, dan apakah sumbernya sudah lolos audit.
 */
export interface RegionAvailability {
  code: string;
  name: string;
  geoLevel: string;
  available: number;
  expected: number;
  period: string;
  /** 'lengkap' | 'sebagian' | 'tidak_ada' */
  level: 'lengkap' | 'sebagian' | 'tidak_ada';
  hasAuditedSource: boolean;
}

export function computeAvailability(
  regions: readonly Region[],
  definitions: readonly IndicatorDefinition[],
  values: readonly IndicatorValue[],
  auditedDatasetCodes: ReadonlySet<string>,
): RegionAvailability[] {
  return regions
    .map((region) => {
      const own = values.filter((v) => v.regionCode === region.code);
      const countable = own.filter((v) => COUNTABLE_STATUSES.has(v.status));
      const expected = definitions.filter((d) => d.geoLevels.includes(region.geoLevel)).length;
      const available = countable.length;
      const years = countable
        .map((v) => Number(v.referencePeriod.slice(0, 4)))
        .filter((y) => Number.isFinite(y));
      const period = years.length > 0 ? String(Math.max(...years)) : '';
      const hasAuditedSource = own.some((v) =>
        v.datasetCode.split('+').some((code) => code !== '' && auditedDatasetCodes.has(code)),
      );
      const level: RegionAvailability['level'] =
        expected === 0 || available === 0 ? 'tidak_ada' : available >= expected ? 'lengkap' : 'sebagian';
      return {
        code: region.code,
        name: region.name,
        geoLevel: region.geoLevel,
        available,
        expected,
        period,
        level,
        hasAuditedSource,
      };
    })
    .sort((a, b) => a.code.localeCompare(b.code));
}
