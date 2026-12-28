import type { IndicatorDefinition, IndicatorValue, Region } from '@geobiz/domain';
import { COUNTABLE_STATUSES, computeIndicators } from '@geobiz/domain';

/**
 * Ketersediaan data per wilayah (SRS FR-A04): berapa indikator yang punya nilai layak
 * dibanding yang diharapkan, dan apakah sumbernya sudah lolos audit. Indikator turunan
 * dihitung lewat domain, jadi jumlahnya sama dengan yang tampil di hasil analisis.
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
  asOfYear: number,
): RegionAvailability[] {
  const cells = computeIndicators(regions, definitions, values, asOfYear);
  return regions
    .map((region) => {
      const own = values.filter((v) => v.regionCode === region.code);
      const countable = cells.filter(
        (c) => c.regionCode === region.code && COUNTABLE_STATUSES.has(c.status),
      );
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
        expected === 0 || available === 0
          ? 'tidak_ada'
          : available >= expected
            ? 'lengkap'
            : 'sebagian';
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
