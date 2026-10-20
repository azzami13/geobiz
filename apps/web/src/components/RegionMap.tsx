'use client';

import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef } from 'react';
import type { RegionFeatureCollection } from '@geobiz/data-access';

interface Props {
  geojson: RegionFeatureCollection;
  geoLevel: string;
  selected: readonly string[];
  onToggle: (code: string) => void;
}

const SOURCE = 'regions';

/**
 * Peta wilayah tanpa tile pihak ketiga (ADR-09): hanya batas wilayah di atas latar polos.
 * Basemap vektor opsional menyusul setelah ketentuan penggunaannya diperiksa (BL-068).
 */
export default function RegionMap({ geojson, geoLevel, selected, onToggle }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const readyRef = useRef(false);
  const toggleRef = useRef(onToggle);
  const selectedRef = useRef(selected);
  toggleRef.current = onToggle;
  selectedRef.current = selected;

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
        paint: {
          'fill-color': [
            'case',
            ['boolean', ['feature-state', 'selected'], false],
            '#3a6b47',
            '#c3d3c5',
          ],
          'fill-opacity': 0.95,
        },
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
            '#566470',
          ],
          'line-width': ['case', ['boolean', ['feature-state', 'selected'], false], 2.5, 1],
        },
      });
      map.on('click', 'wilayah-isi', (e) => {
        const code = e.features?.[0]?.properties?.code;
        if (typeof code === 'string') toggleRef.current(code);
      });
      map.on('mouseenter', 'wilayah-isi', () => (map.getCanvas().style.cursor = 'pointer'));
      map.on('mouseleave', 'wilayah-isi', () => (map.getCanvas().style.cursor = ''));
      readyRef.current = true;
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
    // Peta dibuat sekali; perubahan level dan pilihan ditangani efek di bawah.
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

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Peta wilayah. Gunakan daftar di samping sebagai alternatif."
    />
  );
}
