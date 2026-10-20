import type { DatasetInfo, IndicatorDefinition, IndicatorValue, Region } from '@geobiz/domain';

/** Port repositori. Implementasi Postgres/PostGIS menyusul (BL-024). */
export interface DataRepository {
  listRegions(): Promise<Region[]>;
  listDefinitions(scenario: string): Promise<IndicatorDefinition[]>;
  listDatasets(): Promise<DatasetInfo[]>;
  getValues(regionCodes: readonly string[]): Promise<IndicatorValue[]>;
}

export interface RegionFeatureCollection {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: { code: string; name: string; geoLevel: string };
    geometry: { type: 'Polygon'; coordinates: number[][][] };
  }>;
}
