'use client';

import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef, useState } from 'react';
import { BASEMAP_SOURCE, BASEMAP_STYLE } from '../lib/basemap';
import {
  circleRing,
  clampRadius,
  destination,
  distance,
  formatDistance,
  roundRadius,
} from '../lib/geo';
import type { LngLat } from '../lib/geo';

interface Props {
  center: LngLat;
  radius: number;
  /** Jarak pembanding dalam meter, digambar sebagai garis putus-putus. */
  rings: readonly number[];
  onCenterChange: (center: LngLat) => void;
  onRadiusChange: (meters: number) => void;
}

const HANDLE_BEARING = 90;

function circles(center: LngLat, radius: number, rings: readonly number[]) {
  return {
    type: 'FeatureCollection' as const,
    features: [
      ...rings.map((meters) => ({ meters, kind: 'pembanding' })),
      { meters: radius, kind: 'utama' },
    ].map(({ meters, kind }) => ({
      type: 'Feature' as const,
      properties: { kind },
      geometry: { type: 'Polygon' as const, coordinates: [circleRing(center, meters)] },
    })),
  };
}

/** Peta OSM dengan satu titik pusat dan radius yang bisa ditarik dari tepinya. */
export default function RadiusMap({
  center,
  radius,
  rings,
  onCenterChange,
  onRadiusChange,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const centerMarkerRef = useRef<maplibregl.Marker | null>(null);
  const handleRef = useRef<maplibregl.Marker | null>(null);
  const draggingRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [settled, setSettled] = useState(0);
  const [tilesFailed, setTilesFailed] = useState(false);
  const latest = useRef({ center, radius, onCenterChange, onRadiusChange });
  latest.current = { center, radius, onCenterChange, onRadiusChange };

  useEffect(() => {
    if (!containerRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: BASEMAP_STYLE,
      center: [...latest.current.center],
      zoom: 13,
      maxZoom: 19,
      attributionControl: false,
      cooperativeGestures: true,
      locale: {
        'CooperativeGesturesHandler.WindowsHelpText': 'Tahan Ctrl sambil menggulir untuk zoom',
        'CooperativeGesturesHandler.MacHelpText': 'Tahan ⌘ sambil menggulir untuk zoom',
        'CooperativeGesturesHandler.MobileHelpText': 'Gunakan dua jari untuk menggeser peta',
        'NavigationControl.ZoomIn': 'Perbesar',
        'NavigationControl.ZoomOut': 'Perkecil',
      },
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-right');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

    map.on('error', (e) => {
      if ((e as { sourceId?: string }).sourceId === BASEMAP_SOURCE) setTilesFailed(true);
    });
    map.on('data', (e) => {
      const event = e as { sourceId?: string; tile?: { state?: string } };
      if (event.sourceId === BASEMAP_SOURCE && event.tile?.state === 'loaded') {
        setTilesFailed(false);
      }
    });

    const pin = document.createElement('div');
    pin.className = 'radius-pin';
    const centerMarker = new maplibregl.Marker({ element: pin, draggable: true })
      .setLngLat([...latest.current.center])
      .addTo(map);
    centerMarker.on('dragstart', () => {
      draggingRef.current = true;
    });
    centerMarker.on('drag', () => {
      const { lng, lat } = centerMarker.getLngLat();
      latest.current.onCenterChange([lng, lat]);
    });

    const grip = document.createElement('div');
    grip.className = 'radius-handle';
    const handle = new maplibregl.Marker({ element: grip, draggable: true })
      .setLngLat([...destination(latest.current.center, latest.current.radius, HANDLE_BEARING)] as [
        number,
        number,
      ])
      .addTo(map);
    handle.on('dragstart', () => {
      draggingRef.current = true;
    });
    handle.on('drag', () => {
      const { lng, lat } = handle.getLngLat();
      const meters = distance(latest.current.center, [lng, lat]);
      latest.current.onRadiusChange(clampRadius(roundRadius(meters)));
    });

    for (const marker of [centerMarker, handle]) {
      marker.on('dragend', () => {
        draggingRef.current = false;
        setSettled((n) => n + 1);
      });
    }
    // Klik pada penanda juga sampai ke peta; hanya klik di luar penanda yang memindahkan titik.
    map.on('click', (e) => {
      const target = e.originalEvent.target;
      if (target instanceof Element && target.closest('.maplibregl-marker')) return;
      latest.current.onCenterChange([e.lngLat.lng, e.lngLat.lat]);
    });
    centerMarkerRef.current = centerMarker;
    handleRef.current = handle;

    map.on('load', () => {
      map.addSource('radius', {
        type: 'geojson',
        data: circles([0, 0], 1, []),
        // Tanpa penyederhanaan supaya lingkaran tetap mulus.
        tolerance: 0,
      });
      map.addLayer({
        id: 'radius-isi',
        type: 'fill',
        source: 'radius',
        filter: ['==', ['get', 'kind'], 'utama'],
        paint: { 'fill-color': '#3a6b47', 'fill-opacity': 0.18 },
      });
      map.addLayer({
        id: 'radius-pembanding',
        type: 'line',
        source: 'radius',
        filter: ['==', ['get', 'kind'], 'pembanding'],
        paint: { 'line-color': '#26356b', 'line-width': 2, 'line-dasharray': [3, 2] },
      });
      map.addLayer({
        id: 'radius-garis',
        type: 'line',
        source: 'radius',
        filter: ['==', ['get', 'kind'], 'utama'],
        paint: { 'line-color': '#2c5436', 'line-width': 3 },
      });
      setReady(true);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // Peta dibuat sekali; perubahan titik dan radius ditangani efek di bawah.
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.getSource<maplibregl.GeoJSONSource>('radius')?.setData(circles(center, radius, rings));
    centerMarkerRef.current?.setLngLat([...center]);
    const [lng, lat] = destination(center, radius, HANDLE_BEARING);
    handleRef.current?.setLngLat([lng, lat]);

    const labels = [...rings, radius].map((meters) => {
      const label = document.createElement('span');
      label.className = `radius-label${meters === radius ? ' main' : ''}`;
      label.textContent = formatDistance(meters);
      const [x, y] = destination(center, meters, 0);
      return new maplibregl.Marker({ element: label }).setLngLat([x, y]).addTo(map);
    });
    return () => labels.forEach((label) => label.remove());
  }, [center, radius, rings, ready]);

  // Tampilan menyesuaikan setelah nilai berhenti berubah, dan tidak bergerak saat penanda ditarik.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || draggingRef.current) return;
    const timer = setTimeout(() => {
      const outer = Math.max(radius, ...rings);
      const bounds = new maplibregl.LngLatBounds();
      for (const point of circleRing(center, outer, 8)) bounds.extend(point);
      map.fitBounds(bounds, { padding: 48, duration: 400 });
    }, 200);
    return () => clearTimeout(timer);
  }, [center, radius, rings, ready, settled]);

  return (
    <>
      <div
        ref={containerRef}
        role="region"
        aria-label="Peta OpenStreetMap. Titik dan radius juga bisa diatur lewat formulir di halaman ini."
      />
      {tilesFailed ? (
        <p className="map-notice" role="status">
          Peta dasar belum bisa dimuat. Periksa koneksi internet. Radius tetap bisa diatur.
        </p>
      ) : null}
    </>
  );
}
