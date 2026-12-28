import type { LngLat } from './geo';

/**
 * Titik awal peta: perkiraan pusat sembilan kota di Jawa Barat. Hanya untuk memindahkan
 * tampilan peta, bukan kunci wilayah dan bukan data analisis.
 */
export const START_PLACES: readonly { name: string; center: LngLat }[] = [
  { name: 'Kota Bandung', center: [107.607, -6.9217] },
  { name: 'Kota Banjar', center: [108.5342, -7.3707] },
  { name: 'Kota Bekasi', center: [106.9756, -6.2383] },
  { name: 'Kota Bogor', center: [106.7932, -6.5971] },
  { name: 'Kota Cimahi', center: [107.5425, -6.8722] },
  { name: 'Kota Cirebon', center: [108.5523, -6.732] },
  { name: 'Kota Depok', center: [106.7942, -6.4025] },
  { name: 'Kota Sukabumi', center: [106.93, -6.9277] },
  { name: 'Kota Tasikmalaya', center: [108.2207, -7.3274] },
];
