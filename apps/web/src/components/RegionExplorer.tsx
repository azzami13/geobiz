'use client';

import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import type { RegionFeatureCollection } from '@geobiz/data-access';
import type { Region } from '@geobiz/domain';
import type { RegionAvailability } from '../lib/availability';
import { GEO_LEVEL_LABEL } from '../lib/reason-text';

const RegionMap = dynamic(() => import('./RegionMap'), {
  ssr: false,
  loading: () => (
    <p className="muted" style={{ padding: '1rem' }}>
      Memuat peta...
    </p>
  ),
});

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
  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [basket, setBasket] = useState<string[]>([]);
  const [showPoints, setShowPoints] = useState(false);

  const infoByCode = useMemo(
    () => new Map(availability.map((a) => [a.code, a])),
    [availability],
  );

  const valueStyles = useMemo(() => {
    const out: Record<string, 'bernilai' | 'nol' | 'tanpa_data'> = {};
    for (const item of availability) {
      if (item.available === 0) out[item.code] = 'tanpa_data';
      else if (item.available < item.expected) out[item.code] = 'nol';
      else out[item.code] = 'bernilai';
    }
    return out;
  }, [availability]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return regions
      .filter((r) => r.geoLevel === level)
      .filter((r) => (q ? r.name.toLowerCase().includes(q) : true));
  }, [regions, level, query]);

  const info = highlighted ? infoByCode.get(highlighted) : null;

  const toggleBasket = (code: string) => {
    setBasket((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  };

  return (
    <div className="setup">
      <div>
        <div className="map-box">
          <RegionMap
            geojson={geojson}
            geoLevel={level}
            selected={basket}
            valueStyles={valueStyles}
            highlighted={highlighted}
            onHighlight={setHighlighted}
            onToggle={toggleBasket}
            showBusinessPoints={showPoints}
          />
        </div>
        <div className="map-legend">
          <span>
            <i style={{ background: '#9dbfa4' }} />
            Ada data
          </span>
          <span>
            <i style={{ background: '#8fa8d8' }} />
            Ada yang tidak tersedia
          </span>
          <span>
            <i style={{ background: '#efe3c6' }} />
            Tanpa data
          </span>
          <span>
            <i style={{ background: '#3a6b47' }} />
            Dipilih
          </span>
        </div>
        <div className="layer-note">
          <label className="muted small layer-toggle">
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
      </div>

      <div>
        <div className="field">
          <label htmlFor="tingkat-jelajah">Tingkat wilayah</label>
          <select id="tingkat-jelajah" value={level} onChange={(e) => setLevel(e.target.value)}>
            {levels.map((l) => (
              <option key={l} value={l}>
                {GEO_LEVEL_LABEL[l] ?? l}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="cari-jelajah">Cari wilayah</label>
          <input
            id="cari-jelajah"
            type="search"
            value={query}
            placeholder="Ketik nama wilayah..."
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {info ? (
          <section className="region-card" aria-label={`Ringkasan ${info.name}`}>
            <h2>{info.name}</h2>
            <p>
              Data tersedia: {info.available} dari {info.expected} indikator
            </p>
            <p>Periode: {info.period || 'tidak ada'}</p>
            <p>
              Sumber:{' '}
              {info.hasAuditedSource
                ? 'sudah lolos pemeriksaan kualitas'
                : 'belum lolos pemeriksaan kualitas'}
            </p>
            <button
              type="button"
              className="btn secondary"
              onClick={() => toggleBasket(info.code)}
            >
              {basket.includes(info.code) ? 'Hapus dari perbandingan' : 'Tambah ke perbandingan'}
            </button>
          </section>
        ) : (
          <p className="muted small">Arahkan kursor ke wilayah di peta untuk melihat ringkasannya.</p>
        )}

        <h3>Wilayah pada tingkat ini</h3>
        {filtered.length === 0 ? (
          <p className="muted">Tidak ada wilayah yang cocok dengan pencarian itu.</p>
        ) : (
          <ul className="check-list">
            {filtered.map((r) => {
              const item = infoByCode.get(r.code);
              return (
                <li key={r.code}>
                  <label>
                    <input
                      type="checkbox"
                      checked={basket.includes(r.code)}
                      onChange={() => toggleBasket(r.code)}
                    />
                    {r.name}{' '}
                    {item ? (
                      <span className={`pill ${item.level === 'lengkap' ? '' : 'warn'}`}>
                        {item.available}/{item.expected}
                      </span>
                    ) : null}
                  </label>
                </li>
              );
            })}
          </ul>
        )}

        <p className="muted small" aria-live="polite">
          {basket.length} wilayah di daftar perbandingan.
        </p>
        <p>
          <a
            className={`btn${basket.length < 2 ? ' disabled' : ''}`}
            aria-disabled={basket.length < 2}
            href={`/analisis/baru?pilih=${basket.join(',')}`}
          >
            Lanjut ke analisis
          </a>
        </p>
      </div>
    </div>
  );
}
