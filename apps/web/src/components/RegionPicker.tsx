import { useMemo, useState } from 'react';
import type { Region } from '@geobiz/domain';
import type { RegionAvailability } from '../lib/availability';

/**
 * Pemilih wilayah (CMP-02, FR-A02/A03/A04). Pencarian nama plus daftar bertingkat,
 * dengan lencana ketersediaan data. Daftar ini juga jadi alternatif peta (UX-A04).
 */
interface Props {
  regions: readonly Region[];
  availability: readonly RegionAvailability[];
  selected: readonly string[];
  onToggle: (code: string) => void;
  disabled?: readonly string[];
}

const LEVEL_LABEL: Record<string, string> = {
  PROVINCE: 'Provinsi',
  REGENCY_CITY: 'Kabupaten/kota',
  DISTRICT: 'Kecamatan',
  VILLAGE: 'Desa/kelurahan',
};

const LEVEL_MARK: Record<string, string> = {
  lengkap: 'Data lengkap',
  sebagian: 'Sebagian',
  tidak_ada: 'Tidak ada data',
};

export function RegionPicker({ regions, availability, selected, onToggle, disabled = [] }: Props) {
  const [query, setQuery] = useState('');
  const byCode = useMemo(
    () => new Map(availability.map((a) => [a.code, a])),
    [availability],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return regions;
    return regions.filter((r) => r.name.toLowerCase().includes(q));
  }, [regions, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, Region[]>();
    for (const r of filtered) {
      const list = map.get(r.geoLevel) ?? [];
      list.push(r);
      map.set(r.geoLevel, list);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <div className="picker">
      <div className="field">
        <label htmlFor="cari-wilayah">Cari wilayah</label>
        <input
          id="cari-wilayah"
          type="search"
          value={query}
          placeholder="Ketik nama wilayah..."
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {grouped.length === 0 ? (
        <p className="muted">Tidak ada wilayah yang cocok dengan pencarian itu.</p>
      ) : (
        grouped.map(([level, list]) => (
          <fieldset key={level} className="picker-group">
            <legend>{LEVEL_LABEL[level] ?? level}</legend>
            <ul className="check-list">
              {list.map((r) => {
                const info = byCode.get(r.code);
                const isSelected = selected.includes(r.code);
                const isDisabled = disabled.includes(r.code);
                return (
                  <li key={r.code}>
                    <label>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={isDisabled && !isSelected}
                        onChange={() => onToggle(r.code)}
                      />
                      <span className="picker-name">{r.name}</span>
                      {info ? (
                        <span className={`pill ${info.level === 'lengkap' ? '' : 'warn'}`}>
                          {LEVEL_MARK[info.level]}
                          {info.expected > 0 ? ` (${info.available}/${info.expected})` : ''}
                        </span>
                      ) : null}
                      {info?.period ? <span className="muted small"> {info.period}</span> : null}
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ))
      )}
    </div>
  );
}
