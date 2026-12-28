'use client';

import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { MAX_REGIONS, MIN_REGIONS } from '@geobiz/contracts';
import type { RegionFeatureCollection } from '@geobiz/data-access';
import type { Region } from '@geobiz/domain';
import type { RegionAvailability } from '../lib/availability';
import { GEO_LEVEL_LABEL } from '../lib/reason-text';
import { MapLegend } from './MapLegend';
import type { RegionStyle } from './RegionMap';
import { RegionPicker } from './RegionPicker';
import { SelectionBar } from './SelectionBar';

const RegionMap = dynamic(() => import('./RegionMap'), {
  ssr: false,
  loading: () => <p className="map-loading">Memuat peta...</p>,
});

const STYLE_OF: Record<RegionAvailability['level'], RegionStyle> = {
  lengkap: 'bernilai',
  sebagian: 'sebagian',
  tidak_ada: 'tanpa_data',
};

/**
 * Eksplorasi wilayah (FLOW-02). Pencarian, sorotan dua arah dengan peta, lencana
 * ketersediaan data, dan keranjang perbandingan.
 */
export function RegionExplorer({
  regions,
  geojson,
  availability,
  businessPointsAllowed,
  businessPointsReason,
}: {
  regions: readonly Region[];
  geojson: RegionFeatureCollection;
  availability: readonly RegionAvailability[];
  businessPointsAllowed: boolean;
  businessPointsReason: string;
}) {
  const levels = useMemo(() => [...new Set(regions.map((r) => r.geoLevel))], [regions]);
  const [level, setLevel] = useState<string>(
    levels.includes('REGENCY_CITY') ? 'REGENCY_CITY' : (levels[0] ?? ''),
  );
  const [highlighted, setHighlighted] = useState<string | null>(null);
  // Ringkasan bertahan pada wilayah terakhir yang ditunjuk supaya tombolnya bisa dijangkau.
  const [inspected, setInspected] = useState<string | null>(null);
  const [basket, setBasket] = useState<string[]>([]);
  const [showPoints, setShowPoints] = useState(false);

  const valueStyles = useMemo(
    () => Object.fromEntries(availability.map((a) => [a.code, STYLE_OF[a.level]])),
    [availability],
  );

  const info = availability.find((a) => a.code === inspected);
  const nameOf = new Map(regions.map((r) => [r.code, r.name]));
  const ready = basket.length >= MIN_REGIONS && basket.length <= MAX_REGIONS;

  const highlight = (code: string | null) => {
    setHighlighted(code);
    if (code) setInspected(code);
  };

  const toggleBasket = (code: string) => {
    setInspected(code);
    setBasket((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  };

  const changeLevel = (next: string) => {
    setLevel(next);
    setBasket([]);
    setInspected(null);
  };

  return (
    <div className="workspace">
      <div className="workspace-map">
        <div className="map-box">
          <RegionMap
            geojson={geojson}
            geoLevel={level}
            selected={basket}
            valueStyles={valueStyles}
            highlighted={highlighted}
            onHighlight={highlight}
            onToggle={toggleBasket}
            showBusinessPoints={showPoints}
          />
        </div>
        <MapLegend items={['bernilai', 'sebagian', 'tanpa_data', 'dipilih']} />

        <section className="region-card" aria-label="Ringkasan wilayah">
          {info ? (
            <>
              <h2>{info.name}</h2>
              <dl>
                <div>
                  <dt>Data tersedia</dt>
                  <dd>
                    {info.available} dari {info.expected} indikator
                  </dd>
                </div>
                <div>
                  <dt>Periode</dt>
                  <dd>{info.period || 'Tidak ada'}</dd>
                </div>
                <div>
                  <dt>Sumber</dt>
                  <dd>{info.hasAuditedSource ? 'Ada yang lolos audit' : 'Belum lolos audit'}</dd>
                </div>
              </dl>
              <button
                type="button"
                className="btn secondary small-btn"
                onClick={() => toggleBasket(info.code)}
              >
                {basket.includes(info.code) ? 'Hapus dari perbandingan' : 'Tambah ke perbandingan'}
              </button>
            </>
          ) : (
            <p className="muted">
              Tunjuk wilayah di peta atau di daftar untuk melihat ringkasan datanya.
            </p>
          )}
        </section>

        <label className="layer-toggle muted small">
          <input
            type="checkbox"
            checked={showPoints}
            disabled={!businessPointsAllowed}
            onChange={(e) => setShowPoints(e.target.checked)}
          />
          <span>
            <strong>Lapisan titik usaha:</strong>{' '}
            {businessPointsAllowed
              ? 'tampilkan titik usaha yang tercatat'
              : `belum bisa ditampilkan. ${businessPointsReason}`}
          </span>
        </label>
      </div>

      <div className="workspace-panel">
        <div className="field">
          <label htmlFor="tingkat-jelajah">Tingkat wilayah</label>
          <select id="tingkat-jelajah" value={level} onChange={(e) => changeLevel(e.target.value)}>
            {levels.map((l) => (
              <option key={l} value={l}>
                {GEO_LEVEL_LABEL[l] ?? l}
              </option>
            ))}
          </select>
        </div>

        <RegionPicker
          legend="Wilayah pada tingkat ini"
          regions={regions.filter((r) => r.geoLevel === level)}
          availability={availability}
          selected={basket}
          highlighted={highlighted}
          onToggle={toggleBasket}
          onHighlight={highlight}
        />

        <SelectionBar
          names={basket.map((c) => nameOf.get(c) ?? c)}
          action={
            ready ? (
              <a className="btn" href={`/analisis/baru?pilih=${basket.join(',')}`}>
                Lanjut ke analisis
              </a>
            ) : (
              <button type="button" className="btn" disabled>
                Lanjut ke analisis
              </button>
            )
          }
        />
      </div>
    </div>
  );
}
