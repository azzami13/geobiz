'use client';

import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef, useState } from 'react';
import type { RegionFeatureCollection } from '@geobiz/data-access';

/**
 * Peta wilayah tanpa tile pihak ketiga (ADR-09): hanya batas wilayah di atas latar polos.
 * Tiga gaya wilayah dibedakan: bernilai, bernilai nol, dan tanpa data (FR-A05).
 * Sorotan bersifat dua arah dengan tabel (FR-B07): `highlighted` berasal dari tabel,
 * `onHighlight` memberi tahu tabel ketika kursor berada di wilayah tertentu.
 */
interface Props {
  geojson: RegionFeatureCollection;
  geoLevel: string;
  selected: readonly string[];
  /** Kode wilayah dengan gaya data: 'bernilai' | 'nol' | 'tanpa_data'. */
  valueStyles?: Readonly<Record<string, 'bernilai' | 'nol' | 'tanpa_data' | 'di_luar'>>;
  highlighted?: string | null;
  onToggle?: (code: string) => void;
  onHighlight?: (code: string | null) => void;
  /** Layer titik usaha. Hanya ditampilkan bila dataset-nya lolos audit. */
  businessPoints?: GeoJSON.FeatureCollection;
  showBusinessPoints?: boolean;
  /**
   * Wilayah yang ikut analisis diberi garis tebal, sedangkan `selected` dipakai
   * untuk pilihan pengguna (keranjang). Pemisahan ini menjaga agar gaya data pada peta
   * tetap terbaca (FR-A05).
   */
  outlineCodes?: readonly string[];
}

const SOURCE = 'regions';

const FILL: Record<string, string> = {
  bernilai: '#9dbfa4',
  nol: '#8fa8d8',
  /** Data tidak tersedia: krem hangat. */
  tanpa_data: '#efe3c6',
  /** Wilayah yang tidak ikut analisis: abu netral, jelas berbeda dari krem. */
  di_luar: '#d7dbde',
};

export default function RegionMap({
  geojson,
  geoLevel,
  selected,
  valueStyles = {},
  highlighted = null,
  onToggle,
  onHighlight,
  businessPoints,
  showBusinessPoints = false,
  outlineCodes = [],
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const readyRef = useRef(false);
  // Peta baru siap setelah event 'load'; efek yang menulis gaya waits for this.
  const [mapReady, setMapReady] = useState(false);
  const toggleRef = useRef(onToggle);
  const highlightRef = useRef(onHighlight);
  const selectedRef = useRef(selected);
  const stylesRef = useRef(valueStyles);
  toggleRef.current = onToggle;
  highlightRef.current = onHighlight;
  selectedRef.current = selected;
  stylesRef.current = valueStyles;

  const boundsFor = (level: string) => {
    const bounds = new maplibregl.LngLatBounds();
    for (const f of geojson.features) {
      if (f.properties.geoLevel !== level) continue;
      for (const ring of f.geometry.coordinates) {
        for (const [lng, lat] of ring) if (lng !== undefined && lat !== undefined) bounds.extend([lng, lat]);
      }
    }
    return bounds;
  };

  /**
   * Urutan warna: disorot > pilihan pengguna > gaya data > default.
   * Gaya data tetap terlihat pada wilayah yang ikut analisis, karena outline dipisah
   * dari warna isi (FR-A05, FR-B07).
   */
  const fillExpr = (): unknown => {
    const cases: unknown[] = ['case'];
    cases.push(['boolean', ['feature-state', 'highlighted'], false], '#e1a91a');
    cases.push(['boolean', ['feature-state', 'selected'], false], '#3a6b47');
    for (const [code, style] of Object.entries(stylesRef.current)) {
      cases.push(['==', ['get', 'code'], code], FILL[style]);
    }
    cases.push('#c3d3c5');
    return cases;
  };

  useEffect(() => {
    if (!containerRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {},
        layers: [{ id: 'latar', type: 'background', paint: { 'background-color': '#e4eae4' } }],
      },
      attributionControl: false,
      cooperativeGestures: true,
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    map.on('load', () => {
      map.addSource(SOURCE, {
        type: 'geojson',
        data: geojson as unknown as GeoJSON.FeatureCollection,
        promoteId: 'code',
      });
      map.addLayer({
        id: 'wilayah-isi',
        type: 'fill',
        source: SOURCE,
        paint: { 'fill-color': fillExpr() as never, 'fill-opacity': 0.95 },
      });
      map.addLayer({
        id: 'wilayah-garis',
        type: 'line',
        source: SOURCE,
        paint: {
          'line-color': [
            'case',
            ['boolean', ['feature-state', 'selected'], false],
            '#18222c',
            ['boolean', ['feature-state', 'highlighted'], false],
            '#a8740a',
            '#566470',
          ],
          'line-width': ['case', ['boolean', ['feature-state', 'selected'], false], 2.5, 1],
        },
      });

      if (businessPoints) {
        map.addSource('titik-usaha', {
          type: 'geojson',
          data: businessPoints as unknown as GeoJSON.FeatureCollection,
        });
        map.addLayer({
          id: 'titik-usaha-lingkaran',
          type: 'circle',
          source: 'titik-usaha',
          paint: {
            'circle-radius': 4,
            'circle-color': '#ae2d3f',
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 1,
          },
        });
      }

      map.on('click', 'wilayah-isi', (e) => {
        const code = e.features?.[0]?.properties?.code;
        if (typeof code === 'string') toggleRef.current?.(code);
      });
      map.on('mouseenter', 'wilayah-isi', (e) => {
        map.getCanvas().style.cursor = 'pointer';
        const code = e.features?.[0]?.properties?.code;
        highlightRef.current?.(typeof code === 'string' ? code : null);
      });
      map.on('mouseleave', 'wilayah-isi', () => {
        map.getCanvas().style.cursor = '';
        highlightRef.current?.(null);
      });
      readyRef.current = true;
      setMapReady(true);
      map.setFilter('wilayah-isi', ['==', ['get', 'geoLevel'], geoLevel]);
      map.setFilter('wilayah-garis', ['==', ['get', 'geoLevel'], geoLevel]);
      map.fitBounds(boundsFor(geoLevel), { padding: 24, duration: 0 });
      for (const f of geojson.features) {
        map.setFeatureState(
          { source: SOURCE, id: f.properties.code },
          { selected: selectedRef.current.includes(f.properties.code) },
        );
      }
    });

    return () => {
      readyRef.current = false;
      map.remove();
      mapRef.current = null;
    };
    // Peta dibuat sekali; perubahan level, pilihan, dan gaya ditangani efek di bawah.
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    map.setFilter('wilayah-isi', ['==', ['get', 'geoLevel'], geoLevel]);
    map.setFilter('wilayah-garis', ['==', ['get', 'geoLevel'], geoLevel]);
    map.fitBounds(boundsFor(geoLevel), { padding: 24, duration: 0 });
  }, [geoLevel]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    for (const f of geojson.features) {
      map.setFeatureState(
        { source: SOURCE, id: f.properties.code },
        { selected: selected.includes(f.properties.code) },
      );
    }
  }, [selected, geojson]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current || !mapReady) return;
    map.setPaintProperty('wilayah-isi', 'fill-color', fillExpr() as never);
  }, [valueStyles, mapReady]);

  // Garis tebal menandai wilayah yang ikut analisis, terpisah dari warna isi.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current || !mapReady) return;
    const set = new Set(outlineCodes);
    for (const f of geojson.features) {
      map.setFeatureState({ source: SOURCE, id: f.properties.code }, { outline: set.has(f.properties.code) });
    }
    map.setPaintProperty('wilayah-garis', 'line-width', [
      'case',
      ['boolean', ['feature-state', 'outline'], false],
      3,
      ['boolean', ['feature-state', 'selected'], false],
      2.5,
      1,
    ]);
  }, [outlineCodes, geojson, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    for (const f of geojson.features) {
      map.setFeatureState(
        { source: SOURCE, id: f.properties.code },
        { highlighted: f.properties.code === highlighted },
      );
    }
  }, [highlighted, geojson]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current || !businessPoints) return;
    if (!map.getLayer('titik-usaha-lingkaran')) return;
    map.setLayoutProperty(
      'titik-usaha-lingkaran',
      'visibility',
      showBusinessPoints ? 'visible' : 'none',
    );
  }, [showBusinessPoints, businessPoints]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Peta wilayah. Gunakan daftar di samping sebagai alternatif."
    />
  );
}
