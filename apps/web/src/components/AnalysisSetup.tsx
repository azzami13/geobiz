'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import type { RegionFeatureCollection } from '@geobiz/data-access';
import { MAX_REGIONS, MIN_REGIONS } from '@geobiz/contracts';
import type { Region } from '@geobiz/domain';
import type { RegionAvailability } from '../lib/availability';
import { GEO_LEVEL_LABEL } from '../lib/reason-text';
import { RegionPicker } from './RegionPicker';

const RegionMap = dynamic(() => import('./RegionMap'), {
  ssr: false,
  loading: () => (
    <p className="muted" style={{ padding: '1rem' }}>
      Memuat peta...
    </p>
  ),
});

interface Preset {
  id: string;
  title: string;
  codes: readonly string[];
}

interface Props {
  regions: Region[];
  geojson: RegionFeatureCollection;
  presets: readonly Preset[];
  initialCodes: string[];
  availability: readonly RegionAvailability[];
}

/**
 * Layar penyiapan analisis (SCR-03, BL-070). Tahap: pilih skenario, pilih tingkat
 * geografis, pilih wilayah, lalu jalankan. Peringatan ketidaksebandingan tampil sebelum
 * analisis dijalankan (OQ-19).
 */
export function AnalysisSetup({
  regions,
  geojson,
  presets,
  initialCodes,
  availability,
}: Props) {
  const router = useRouter();
  const levels = useMemo(() => [...new Set(regions.map((r) => r.geoLevel))], [regions]);
  const [level, setLevel] = useState<string>(
    levels.includes('REGENCY_CITY') ? 'REGENCY_CITY' : (levels[0] ?? ''),
  );
  const [selected, setSelected] = useState<string[]>(initialCodes);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const visible = regions.filter((r) => r.geoLevel === level);
  const tooFew = selected.length < MIN_REGIONS;

  const toggle = (code: string) => {
    setError(null);
    setSelected((prev) => {
      if (prev.includes(code)) return prev.filter((c) => c !== code);
      if (prev.length >= MAX_REGIONS) {
        setError(`Maksimal ${MAX_REGIONS} wilayah dalam satu analisis.`);
        return prev;
      }
      return [...prev, code];
    });
  };

  const changeLevel = (next: string) => {
    setLevel(next);
    setSelected([]);
    setError(null);
  };

  /** Peringatan awal: periode atau ketersediaan data antarwilayah berbeda (OQ-19). */
  const warnings = useMemo(() => {
    const info = new Map(availability.map((a) => [a.code, a]));
    const periods = new Set(
      selected.map((c) => info.get(c)?.period).filter((p): p is string => !!p && p.length > 0),
    );
    const out: string[] = [];
    if (periods.size > 1) {
      out.push(
        `Periode data wilayah terpilih berbeda (${[...periods].sort().join(', ')}). Perbandingan mungkin tidak adil.`,
      );
    }
    const tanpaData = selected.filter((c) => (info.get(c)?.available ?? 0) === 0);
    if (tanpaData.length > 0) {
      out.push(
        `${tanpaData.length} wilayah terpilih tidak punya data yang bisa dinilai: ${tanpaData
          .map((c) => info.get(c)?.name ?? c)
          .join(', ')}.`,
      );
    }
    return out;
  }, [selected, availability]);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/analyses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario: 'cafe_restaurant',
          geoLevel: level,
          regionCodes: selected,
        }),
      });
      const body = (await res.json()) as { id?: string; error?: { message: string } };
      if (!res.ok || !body.id) {
        setError(body.error?.message ?? 'Analisis gagal dijalankan. Coba lagi.');
        setBusy(false);
        return;
      }
      router.push(`/analisis/${body.id}`);
    } catch {
      setError('Tidak dapat terhubung ke server. Periksa koneksi, lalu coba lagi.');
      setBusy(false);
    }
  }

  return (
    <div className="setup">
      <div>
        <div className="map-box">
          <RegionMap
            geojson={geojson}
            geoLevel={level}
            selected={selected}
            onToggle={toggle}
          />
        </div>
        <div className="map-legend">
          <span>
            <i style={{ background: '#c3d3c5' }} />
            Belum dipilih
          </span>
          <span>
            <i style={{ background: '#3a6b47' }} />
            Dipilih
          </span>
        </div>
      </div>

      <div>
        <div className="field">
          <label htmlFor="skenario">Skenario usaha</label>
          <select id="skenario" defaultValue="cafe_restaurant" disabled>
            <option value="cafe_restaurant">Kafe dan restoran</option>
          </select>
          <p className="muted small">
            Skenario lain belum tersedia. Kafe dan restoran satu-satunya skenario pada versi ini.
          </p>
        </div>

        <div className="field">
          <label htmlFor="tingkat">Tingkat wilayah</label>
          <select id="tingkat" value={level} onChange={(e) => changeLevel(e.target.value)}>
            {levels.map((l) => (
              <option key={l} value={l}>
                {GEO_LEVEL_LABEL[l] ?? l}
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend>
            Pilih {MIN_REGIONS} sampai {MAX_REGIONS} wilayah
          </legend>
          <RegionPicker
            regions={visible}
            availability={availability}
            selected={selected}
            onToggle={toggle}
          />
        </fieldset>

        <p className="muted small" aria-live="polite">
          {selected.length} wilayah dipilih.{' '}
          {tooFew ? `Pilih minimal ${MIN_REGIONS} untuk membandingkan.` : ''}
        </p>

        {warnings.length > 0 ? (
          <div className="warn-box" role="status">
            <p className="warn-title">Perhatian sebelum analisis dijalankan</p>
            <ul>
              {warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {error ? (
          <p className="error-msg" role="alert">
            {error}
          </p>
        ) : null}

        <p>
          <button type="button" className="btn" disabled={tooFew || busy} onClick={submit}>
            {busy ? 'Menjalankan...' : 'Jalankan analisis'}
          </button>
        </p>

        <h3>Coba contoh</h3>
        <p className="muted small">Pilihan siap pakai untuk melihat perilaku data contoh.</p>
        <p style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {presets.map((p) => (
            <button
              type="button"
              className="btn secondary"
              key={p.id}
              onClick={() => {
                setLevel('REGENCY_CITY');
                setSelected([...p.codes]);
                setError(null);
              }}
            >
              {p.title}
            </button>
          ))}
        </p>
      </div>
    </div>
  );
}
