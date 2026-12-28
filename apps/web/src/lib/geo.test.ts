import { describe, expect, it } from 'vitest';
import {
  MAX_RADIUS_M,
  MIN_RADIUS_M,
  circleAreaKm2,
  circleRing,
  destination,
  distance,
  formatDistance,
  isValidRadius,
  parseCoordinate,
  radiusToSlider,
  sliderToRadius,
} from './geo';
import type { LngLat } from './geo';

const BANDUNG: LngLat = [107.6191, -6.9175];

describe('geometri radius', () => {
  it('satu derajat lintang sekitar 111,2 km', () => {
    expect(distance([107, -7], [107, -6]) / 1000).toBeCloseTo(111.2, 1);
  });

  it('setiap titik lingkaran berjarak sama dari pusat', () => {
    const ring = circleRing(BANDUNG, 1500);
    expect(ring).toHaveLength(97);
    expect(ring[0]).toEqual(ring.at(-1));
    for (const point of ring) expect(distance(BANDUNG, point)).toBeCloseTo(1500, 3);
  });

  it('arah 90 derajat menuju timur', () => {
    const [lng, lat] = destination(BANDUNG, 1000, 90);
    expect(lng).toBeGreaterThan(BANDUNG[0]);
    expect(lat).toBeCloseTo(BANDUNG[1], 4);
  });

  it('menghitung luas dari jari-jari', () => {
    expect(circleAreaKm2(1000)).toBeCloseTo(Math.PI, 6);
  });
});

describe('masukan radius', () => {
  it('menolak nilai di luar batas dan bukan angka', () => {
    expect(isValidRadius(MIN_RADIUS_M)).toBe(true);
    expect(isValidRadius(MAX_RADIUS_M)).toBe(true);
    expect(isValidRadius(MIN_RADIUS_M - 1)).toBe(false);
    expect(isValidRadius(MAX_RADIUS_M + 1)).toBe(false);
    expect(isValidRadius(Number.NaN)).toBe(false);
  });

  it('ujung penggeser sama dengan batas radius', () => {
    expect(sliderToRadius(0)).toBe(MIN_RADIUS_M);
    expect(sliderToRadius(1000)).toBe(MAX_RADIUS_M);
    expect(sliderToRadius(radiusToSlider(1000))).toBe(1000);
  });

  it('menulis jarak dalam meter atau kilometer', () => {
    expect(formatDistance(750)).toBe('750 m');
    expect(formatDistance(1500)).toBe('1,5 km');
  });
});

describe('parseCoordinate', () => {
  it('membaca lintang lalu bujur', () => {
    expect(parseCoordinate('-6.9175, 107.6191')).toEqual(BANDUNG);
  });

  it('menolak teks dan koordinat di luar bumi', () => {
    expect(parseCoordinate('Bandung')).toBeNull();
    expect(parseCoordinate('107.6191, -6.9175')).toBeNull();
    expect(parseCoordinate('')).toBeNull();
  });
});
