'use client';

import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import {
  MAX_RADIUS_M,
  MIN_RADIUS_M,
  formatCoordinate,
  formatDistance,
  isValidRadius,
  parseCoordinate,
  radiusToSlider,
  sliderToRadius,
} from '../lib/geo';
import type { LngLat } from '../lib/geo';
import { START_PLACES } from '../lib/places';
import { RadiusPreview } from './RadiusPreview';

const RadiusMap = dynamic(() => import('./RadiusMap'), {
  ssr: false,
  loading: () => <p className="map-loading">Memuat peta...</p>,
});

const PRESETS = [500, 1000, 3000, 5000];
type Unit = 'm' | 'km';

const toText = (meters: number, unit: Unit) =>
  String(unit === 'km' ? meters / 1000 : meters).replace('.', ',');

/** Memilih titik di peta OSM lalu mengatur radius jangkauannya. Hanya antarmuka, tanpa data usaha. */
export function RadiusExplorer() {
  const [center, setCenter] = useState<LngLat>(START_PLACES[0]?.center ?? [107.607, -6.9217]);
  const [place, setPlace] = useState(START_PLACES[0]?.name ?? '');
  const [coordText, setCoordText] = useState(() => formatCoordinate(center));
  const [coordError, setCoordError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const [radius, setRadius] = useState(1000);
  const [unit, setUnit] = useState<Unit>('km');
  const [radiusText, setRadiusText] = useState('1');
  const [compare, setCompare] = useState<number[]>([500]);

  const rings = useMemo(() => compare.filter((m) => m !== radius), [compare, radius]);
  const typed = Number(radiusText.replace(',', '.')) * (unit === 'km' ? 1000 : 1);
  const radiusValid = radiusText.trim() !== '' && isValidRadius(typed);

  const moveTo = (next: LngLat, name = '') => {
    setCenter(next);
    setPlace(name);
    setCoordText(formatCoordinate(next));
    setCoordError(null);
  };

  const changeRadius = (meters: number) => {
    setRadius(meters);
    setRadiusText(toText(meters, unit));
  };

  const typeRadius = (text: string) => {
    setRadiusText(text);
    const meters = Number(text.replace(',', '.')) * (unit === 'km' ? 1000 : 1);
    if (text.trim() !== '' && isValidRadius(meters)) setRadius(Math.round(meters));
  };

  const changeUnit = (next: Unit) => {
    setUnit(next);
    setRadiusText(toText(radius, next));
  };

  const submitCoordinate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseCoordinate(coordText);
    if (parsed) moveTo(parsed);
    else setCoordError('Tulis lintang lalu bujur, misalnya -6.92170, 107.60700.');
  };

  const useMyLocation = () => {
    if (!('geolocation' in navigator)) {
      setCoordError('Peramban ini tidak mendukung lokasi. Pilih titik di peta.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        moveTo([coords.longitude, coords.latitude]);
      },
      () => {
        setLocating(false);
        setCoordError('Lokasi tidak bisa dibaca. Izinkan akses lokasi, atau pilih titik di peta.');
      },
      { timeout: 10_000 },
    );
  };

  return (
    <div className="workspace radius-workspace">
      <div className="workspace-map">
        <div className="map-box">
          <RadiusMap
            center={center}
            radius={radius}
            rings={rings}
            onCenterChange={moveTo}
            onRadiusChange={changeRadius}
          />
        </div>
        <p className="muted small map-hint">
          Klik peta untuk memindahkan titik. Tarik bulatan di tepi lingkaran untuk mengubah radius.
        </p>
      </div>

      <div className="workspace-panel radius-panel">
        <h2>Titik pusat</h2>
        <div className="field">
          <label htmlFor="kota-awal">Mulai dari kota</label>
          <select
            id="kota-awal"
            value={place}
            onChange={(e) => {
              const next = START_PLACES.find((p) => p.name === e.target.value);
              if (next) moveTo(next.center, next.name);
            }}
          >
            {place === '' ? <option value="">Titik pilihan sendiri</option> : null}
            {START_PLACES.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <form className="field" onSubmit={submitCoordinate}>
          <label htmlFor="koordinat">Koordinat (lintang, bujur)</label>
          <div className="input-row">
            <input
              id="koordinat"
              type="text"
              value={coordText}
              aria-invalid={coordError !== null}
              aria-describedby={coordError ? 'koordinat-galat' : undefined}
              onChange={(e) => {
                setCoordText(e.target.value);
                setCoordError(null);
              }}
            />
            <button type="submit" className="btn secondary small-btn">
              Terapkan
            </button>
          </div>
          {coordError ? (
            <p className="error-msg small" id="koordinat-galat" role="alert">
              {coordError}
            </p>
          ) : null}
        </form>
        <button type="button" className="link-btn" disabled={locating} onClick={useMyLocation}>
          {locating ? 'Mencari lokasi...' : 'Gunakan lokasi saya'}
        </button>

        <h2>Radius</h2>
        <div className="field">
          <label htmlFor="radius-angka">Jarak dari titik pusat</label>
          <div className="input-row">
            <input
              id="radius-angka"
              type="text"
              inputMode="decimal"
              value={radiusText}
              aria-invalid={!radiusValid}
              aria-describedby="radius-batas"
              onChange={(e) => typeRadius(e.target.value)}
              onBlur={() => setRadiusText(toText(radius, unit))}
            />
            <select
              aria-label="Satuan jarak"
              value={unit}
              onChange={(e) => changeUnit(e.target.value as Unit)}
            >
              <option value="m">meter</option>
              <option value="km">kilometer</option>
            </select>
          </div>
          <input
            type="range"
            min={0}
            max={1000}
            value={radiusToSlider(radius)}
            aria-label="Geser untuk mengatur radius"
            aria-valuetext={formatDistance(radius)}
            onChange={(e) => changeRadius(sliderToRadius(Number(e.target.value)))}
          />
          <p id="radius-batas" className={radiusValid ? 'muted small' : 'error-msg small'}>
            Antara {formatDistance(MIN_RADIUS_M)} dan {formatDistance(MAX_RADIUS_M)}.
          </p>
        </div>

        <fieldset>
          <legend>Jarak cepat</legend>
          <div className="chip-row">
            {PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                className="chip"
                aria-pressed={radius === m}
                onClick={() => changeRadius(m)}
              >
                {formatDistance(m)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Tampilkan jarak pembanding</legend>
          <div className="check-row">
            {PRESETS.map((m) => (
              <label key={m}>
                <input
                  type="checkbox"
                  checked={compare.includes(m)}
                  onChange={() =>
                    setCompare((prev) =>
                      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m],
                    )
                  }
                />
                {formatDistance(m)}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <RadiusPreview radius={radius} rings={rings} />
    </div>
  );
}
