import { periodYear } from './periods';
import type { IndicatorDefinition, IndicatorValue, Region } from './types';
import { COUNTABLE_STATUSES } from './types';

const byKey = (a: IndicatorValue, b: IndicatorValue) =>
  a.regionCode.localeCompare(b.regionCode) || a.indicatorId.localeCompare(b.indicatorId);

function derive(
  def: IndicatorDefinition,
  region: Region,
  index: Map<string, IndicatorValue>,
): IndicatorValue {
  const base = { regionCode: region.code, indicatorId: def.id, unit: def.unit };
  const inputs = (def.inputs ?? []).map((id) => index.get(`${region.code}|${id}`));
  const [first, second] = inputs;

  if (!first || !second || inputs.some((v) => !v || !COUNTABLE_STATUSES.has(v.status))) {
    return {
      ...base,
      value: null,
      referencePeriod: first?.referencePeriod ?? second?.referencePeriod ?? '',
      status: 'MISSING',
      datasetCode: '',
      note: 'Masukan perhitungan tidak tersedia.',
    };
  }
  if (first.referencePeriod !== second.referencePeriod) {
    return {
      ...base,
      value: null,
      referencePeriod: `${first.referencePeriod}/${second.referencePeriod}`,
      status: 'INVALID',
      datasetCode: '',
      note: 'Periode masukan berbeda.',
    };
  }

  const a = first.value as number;
  const b = second.value as number;
  const datasetCode = [...new Set([first.datasetCode, second.datasetCode])].sort().join('+');
  const common = { ...base, referencePeriod: first.referencePeriod, datasetCode };

  if (def.formula === 'DENSITY' || def.formula === 'PER_10K') {
    if (!(b > 0)) {
      return { ...common, value: null, status: 'MISSING', note: 'Pembagi nol atau tidak valid.' };
    }
    const value = def.formula === 'DENSITY' ? a / b : (a / b) * 10000;
    return { ...common, value, status: value === 0 ? 'ZERO' : 'VALID' };
  }
  return { ...common, value: null, status: 'INVALID', note: 'Formula tidak dikenal.' };
}

/**
 * Melengkapi nilai mentah dan menghitung indikator turunan untuk setiap wilayah.
 * - Baris yang tidak ada menjadi MISSING (tidak pernah 0).
 * - Wilayah di luar tingkat geografis indikator menjadi NOT_APPLICABLE.
 * - Kesegaran diterapkan terakhir: nilai lewat batas berstatus STALE.
 */
export function computeIndicators(
  regions: readonly Region[],
  definitions: readonly IndicatorDefinition[],
  rawValues: readonly IndicatorValue[],
  asOfYear: number,
): IndicatorValue[] {
  const index = new Map<string, IndicatorValue>();
  for (const v of rawValues) index.set(`${v.regionCode}|${v.indicatorId}`, v);

  const out: IndicatorValue[] = [];
  const raw = definitions.filter((d) => d.kind === 'RAW');
  const derived = definitions.filter((d) => d.kind === 'DERIVED');

  for (const region of regions) {
    for (const def of raw) {
      if (!def.geoLevels.includes(region.geoLevel)) {
        out.push({
          regionCode: region.code,
          indicatorId: def.id,
          value: null,
          unit: def.unit,
          referencePeriod: '',
          status: 'NOT_APPLICABLE',
          datasetCode: '',
          note: 'Indikator tidak berlaku pada tingkat wilayah ini.',
        });
        continue;
      }
      const found = index.get(`${region.code}|${def.id}`);
      const cell: IndicatorValue = found ?? {
        regionCode: region.code,
        indicatorId: def.id,
        value: null,
        unit: def.unit,
        referencePeriod: '',
        status: 'MISSING',
        datasetCode: '',
        note: 'Tidak ada data pada sumber.',
      };
      out.push(cell);
      index.set(`${region.code}|${def.id}`, cell);
    }
    for (const def of derived) {
      if (!def.geoLevels.includes(region.geoLevel)) {
        out.push({
          regionCode: region.code,
          indicatorId: def.id,
          value: null,
          unit: def.unit,
          referencePeriod: '',
          status: 'NOT_APPLICABLE',
          datasetCode: '',
          note: 'Indikator tidak berlaku pada tingkat wilayah ini.',
        });
        continue;
      }
      out.push(derive(def, region, index));
    }
  }

  const maxAge = new Map(definitions.map((d) => [d.id, d.maxAgeYears]));
  return out
    .map((cell) => {
      const limit = maxAge.get(cell.indicatorId);
      const year = periodYear(cell.referencePeriod);
      if (
        limit != null &&
        year != null &&
        COUNTABLE_STATUSES.has(cell.status) &&
        asOfYear - year > limit
      ) {
        return {
          ...cell,
          status: 'STALE' as const,
          note: `Data tahun ${year} melewati batas kesegaran.`,
        };
      }
      return cell;
    })
    .sort(byKey);
}
