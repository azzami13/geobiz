'use client';

import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef, useState } from 'react';
import type { RegionFeatureCollection } from '@geobiz/data-access';

/**
 * Peta wilayah tanpa tile pihak ketiga (ADR-09): hanya batas wilayah di atas latar polos.
 * Keadaan data dibedakan dengan warna dan arsir: lengkap, sebagian, dan tanpa data (FR-A05).
 * Nama wilayah ditulis langsung di peta sebagai penanda HTML, jadi tidak perlu berkas glyph.
 * Sorotan bersifat dua arah dengan tabel (FR-B07): `highlighted` berasal dari tabel,
 * `onHighlight` memberi tahu tabel ketika kursor berada di wilayah tertentu.
 */
export type RegionStyle = 'bernilai' | 'sebagian' | 'tanpa_data' | 'di_luar';

interface Props {
  geojson: RegionFeatureCollection;
  geoLevel: string;
  selected: readonly string[];
  /** Gaya data per kode wilayah. */
  valueStyles?: Readonly<Record<string, RegionStyle>>;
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

// Sama dengan kelas `.swatch` di globals.css. MapLibre tidak membaca variabel CSS.
const FILL: Record<RegionStyle, string> = {
  bernilai: '#9dbfa4',
  sebagian: '#dbe7dc',
  tanpa_data: '#f3f5f2',
  di_luar: '#dfe5de',
};

const HATCH: Partial<Record<RegionStyle, string>> = {
  sebagian: '#6f9a79',
  tanpa_data: '#8b969d',
};

/** Ubin arsir diagonal yang menyambung di tiap sisi, sejalan dengan sel `MISSING` di tabel. */
function hatchTile(color: string): ImageData {
  const size = 16;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new ImageData(size, size);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (const offset of [-size, 0, size]) {
    ctx.moveTo(offset - 2, size + 2);
    ctx.lineTo(offset + size + 2, -2);
  }
  ctx.stroke();
  return ctx.getImageData(0, 0, size, size);
}

type Feature = RegionFeatureCollection['features'][number];

function centerOf(feature: Feature): [number, number] {
  const bounds = new maplibregl.LngLatBounds();
  for (const ring of feature.geometry.coordinates) {
    for (const [lng, lat] of ring) {
      if (lng !== undefined && lat !== undefined) bounds.extend([lng, lat]);
    }
  }
  const { lng, lat } = bounds.getCenter();
  return [lng, lat];
}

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
  const labelsRef = useRef<Map<string, HTMLElement>>(new Map());
  const readyRef = useRef(false);
  // Peta baru siap setelah event 'load'; efek yang menulis gaya menunggu ini.
  const [mapReady, setMapReady] = useState(false);
  // Setelah pengguna menggeser peta, ukuran baru tidak lagi memusatkan ulang tampilannya.
  const movedRef = useRef(false);
  const levelRef = useRef(geoLevel);
  const toggleRef = useRef(onToggle);
  const highlightRef = useRef(onHighlight);
  const selectedRef = useRef(selected);
  const stylesRef = useRef(valueStyles);
  levelRef.current = geoLevel;
  toggleRef.current = onToggle;
  highlightRef.current = onHighlight;
  selectedRef.current = selected;
  stylesRef.current = valueStyles;

  const boundsFor = (level: string) => {
    const bounds = new maplibregl.LngLatBounds();
    for (const f of geojson.features) {
      if (f.properties.geoLevel !== level) continue;
      for (const ring of f.geometry.coordinates) {
        for (const [lng, lat] of ring)
          if (lng !== undefined && lat !== undefined) bounds.extend([lng, lat]);
      }
    }
    return bounds;
  };

  /**
   * Urutan warna: pilihan pengguna > gaya data > default. Sorotan memakai garis tebal,
   * bukan warna isi, supaya gaya data tetap terbaca (FR-A05, FR-B07).
   */
  const fillExpr = (): unknown => {
    const cases: unknown[] = ['case'];
    cases.push(['boolean', ['feature-state', 'selected'], false], '#3a6b47');
    for (const [code, style] of Object.entries(stylesRef.current)) {
      cases.push(['==', ['get', 'code'], code], FILL[style]);
    }
    cases.push('#c3d3c5');
    return cases;
  };

  /** Arsir hanya untuk gaya yang memilikinya; dipilih lewat filter per kode wilayah. */
  const hatchFilter = (style: RegionStyle, level: string): unknown => [
    'all',
    ['==', ['get', 'geoLevel'], level],
    [
      'in',
      ['get', 'code'],
      [
        'literal',
        Object.entries(stylesRef.current)
          .filter(([, s]) => s === style)
          .map(([code]) => code),
      ],
    ],
  ];

  const applyLevel = (map: maplibregl.Map, level: string) => {
    map.setFilter('wilayah-isi', ['==', ['get', 'geoLevel'], level]);
    map.setFilter('wilayah-garis', ['==', ['get', 'geoLevel'], level]);
    for (const style of Object.keys(HATCH) as RegionStyle[]) {
      map.setFilter(`wilayah-arsir-${style}`, hatchFilter(style, level) as never);
    }
    for (const f of geojson.features) {
      const label = labelsRef.current.get(f.properties.code);
      if (label) label.hidden = f.properties.geoLevel !== level;
    }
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

    map.on('movestart', (e) => {
      if (e.originalEvent) movedRef.current = true;
    });
    map.on('resize', () => {
      if (readyRef.current && !movedRef.current) {
        map.fitBounds(boundsFor(levelRef.current), { padding: 24, duration: 0 });
      }
    });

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
      for (const [style, color] of Object.entries(HATCH)) {
        map.addImage(`arsir-${style}`, hatchTile(color), { pixelRatio: 2 });
        map.addLayer({
          id: `wilayah-arsir-${style}`,
          type: 'fill',
          source: SOURCE,
          paint: {
            'fill-pattern': `arsir-${style}`,
            'fill-opacity': ['case', ['boolean', ['feature-state', 'selected'], false], 0, 1],
          },
        });
      }
      map.addLayer({
        id: 'wilayah-garis',
        type: 'line',
        source: SOURCE,
        paint: {
          'line-color': [
            'case',
            ['boolean', ['feature-state', 'highlighted'], false],
            '#e1a91a',
            [
              'any',
              ['boolean', ['feature-state', 'selected'], false],
              ['boolean', ['feature-state', 'outline'], false],
            ],
            '#18222c',
            '#8b969d',
          ],
          'line-width': [
            'case',
            ['boolean', ['feature-state', 'highlighted'], false],
            5,
            ['boolean', ['feature-state', 'outline'], false],
            2.5,
            ['boolean', ['feature-state', 'selected'], false],
            2.5,
            1,
          ],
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

      for (const f of geojson.features) {
        const label = document.createElement('span');
        label.className = 'map-label';
        label.textContent = f.properties.name;
        label.setAttribute('aria-hidden', 'true');
        labelsRef.current.set(f.properties.code, label);
        new maplibregl.Marker({ element: label }).setLngLat(centerOf(f)).addTo(map);
      }

      map.on('click', 'wilayah-isi', (e) => {
        const code = e.features?.[0]?.properties?.code;
        if (typeof code === 'string') toggleRef.current?.(code);
      });
      map.on('mousemove', 'wilayah-isi', (e) => {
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
      applyLevel(map, geoLevel);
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
      labelsRef.current.clear();
      map.remove();
      mapRef.current = null;
    };
    // Peta dibuat sekali; perubahan level, pilihan, dan gaya ditangani efek di bawah.
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    applyLevel(map, geoLevel);
    movedRef.current = false;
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
      labelsRef.current
        .get(f.properties.code)
        ?.classList.toggle('selected', selected.includes(f.properties.code));
    }
  }, [selected, geojson, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current || !mapReady) return;
    map.setPaintProperty('wilayah-isi', 'fill-color', fillExpr() as never);
    applyLevel(map, geoLevel);
  }, [valueStyles, mapReady]);

  // Garis tebal menandai wilayah yang ikut analisis, terpisah dari warna isi.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current || !mapReady) return;
    const set = new Set(outlineCodes);
    for (const f of geojson.features) {
      map.setFeatureState(
        { source: SOURCE, id: f.properties.code },
        { outline: set.has(f.properties.code) },
      );
    }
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
      aria-label="Peta wilayah. Gunakan daftar atau tabel di halaman ini sebagai alternatif."
    />
  );
}
