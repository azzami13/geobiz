/** Geometri radius di permukaan bumi. Semua jarak dalam meter, koordinat [bujur, lintang]. */
export type LngLat = readonly [number, number];

const EARTH_RADIUS_M = 6_371_008.8;
const rad = (deg: number) => (deg * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export const MIN_RADIUS_M = 100;
export const MAX_RADIUS_M = 20_000;

export function isValidRadius(meters: number): boolean {
  return Number.isFinite(meters) && meters >= MIN_RADIUS_M && meters <= MAX_RADIUS_M;
}

export function clampRadius(meters: number): number {
  return Math.min(MAX_RADIUS_M, Math.max(MIN_RADIUS_M, meters));
}

/** Titik pada jarak dan arah tertentu (0 = utara, 90 = timur) dari titik asal. */
export function destination([lng, lat]: LngLat, meters: number, bearing: number): LngLat {
  const d = meters / EARTH_RADIUS_M;
  const b = rad(bearing);
  const lat1 = rad(lat);
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(b));
  const dLng = Math.atan2(
    Math.sin(b) * Math.sin(d) * Math.cos(lat1),
    Math.cos(d) - Math.sin(lat1) * Math.sin(lat2),
  );
  return [lng + deg(dLng), deg(lat2)];
}

/** Jarak garis lurus (haversine). */
export function distance([lng1, lat1]: LngLat, [lng2, lat2]: LngLat): number {
  const h =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Cincin tertutup yang mendekati lingkaran, siap dipakai sebagai poligon GeoJSON. */
export function circleRing(center: LngLat, meters: number, steps = 96): [number, number][] {
  const ring = Array.from({ length: steps }, (_, i): [number, number] => {
    const [lng, lat] = destination(center, meters, (i * 360) / steps);
    return [lng, lat];
  });
  const first = ring[0];
  return first ? [...ring, first] : ring;
}

export function circleAreaKm2(meters: number): number {
  return Math.PI * (meters / 1000) ** 2;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  const km = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(meters / 1000);
  return `${km} km`;
}

export function formatArea(km2: number): string {
  const digits = km2 >= 100 ? 0 : km2 >= 1 ? 1 : 2;
  return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: digits }).format(km2)} km²`;
}

export function formatCoordinate([lng, lat]: LngLat): string {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

/** Membaca "lintang, bujur" seperti yang disalin dari aplikasi peta. `null` bila tidak sah. */
export function parseCoordinate(text: string): LngLat | null {
  const match = /^\s*(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)\s*$/.exec(text);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  return Math.abs(lat) <= 85 && Math.abs(lng) <= 180 ? [lng, lat] : null;
}

// Penggeser memakai skala logaritmik supaya jarak dekat tetap mudah diatur.
const SPAN = Math.log(MAX_RADIUS_M / MIN_RADIUS_M);

export function radiusToSlider(meters: number): number {
  return Math.round((Math.log(clampRadius(meters) / MIN_RADIUS_M) / SPAN) * 1000);
}

export function sliderToRadius(position: number): number {
  const meters = MIN_RADIUS_M * Math.exp((position / 1000) * SPAN);
  return clampRadius(roundRadius(meters));
}

/** Pembulatan yang wajar dibaca: 10 m, 50 m, atau 100 m menurut besarnya. */
export function roundRadius(meters: number): number {
  const step = meters < 1000 ? 10 : meters < 5000 ? 50 : 100;
  return Math.round(meters / step) * step;
}
