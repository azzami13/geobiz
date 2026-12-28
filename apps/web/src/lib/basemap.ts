import type { StyleSpecification } from 'maplibre-gl';

/**
 * Peta dasar OpenStreetMap. Server tile publik OSM hanya untuk pemakaian ringan dan
 * pengembangan (ADR-09); untuk rilis, arahkan NEXT_PUBLIC_TILE_URL ke penyedia lain.
 */
const TILE_URL =
  process.env.NEXT_PUBLIC_TILE_URL ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

export const BASEMAP_SOURCE = 'osm';

export const OSM_ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">Kontributor OpenStreetMap</a>';

export const BASEMAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    [BASEMAP_SOURCE]: {
      type: 'raster',
      tiles: [TILE_URL],
      tileSize: 256,
      maxzoom: 19,
      attribution: OSM_ATTRIBUTION,
    },
  },
  layers: [
    { id: 'latar', type: 'background', paint: { 'background-color': '#e4eae3' } },
    { id: 'osm', type: 'raster', source: BASEMAP_SOURCE },
  ],
};
