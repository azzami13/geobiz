import { useMemo, useState } from 'react';
import type { Region } from '@geobiz/domain';
import type { RegionAvailability } from '../lib/availability';

/**
 * Pemilih wilayah (CMP-02, FR-A02/A03/A04). Pencarian nama plus daftar centang dengan
 * lencana ketersediaan data. Daftar ini juga jadi alternatif peta (UX-A04).
 */
interface Props {
  legend: string;
  regions: readonly Region[];
  availability: readonly RegionAvailability[];
  selected: readonly string[];
  highlighted?: string | null;
  onToggle: (code: string) => void;
  onHighlight?: (code: string | null) => void;
}

const LEVEL_MARK: Record<RegionAvailability['level'], string> = {
  lengkap: 'Lengkap',
  sebagian: 'Sebagian',
  tidak_ada: 'Tidak ada data',
};

export function RegionPicker({
  legend,
  regions,
  availability,
  selected,
  highlighted = null,
  onToggle,
  onHighlight,
}: Props) {
  const [query, setQuery] = useState('');
  const byCode = useMemo(() => new Map(availability.map((a) => [a.code, a])), [availability]);

  const search = (text: string) => {
    setQuery(text);
    // Hasil tunggal langsung disorot di peta (AC-A02).
    const q = text.trim().toLowerCase();
    const hits = q ? regions.filter((r) => r.name.toLowerCase().includes(q)) : [];
    onHighlight?.(hits.length === 1 && hits[0] ? hits[0].code : null);
  };

  const q = query.trim().toLowerCase();
  const filtered = q ? regions.filter((r) => r.name.toLowerCase().includes(q)) : regions;

  return (
    <>
      <div className="field">
        <label htmlFor="cari-wilayah">Cari wilayah</label>
        <input
          id="cari-wilayah"
          type="search"
          value={query}
          placeholder="Ketik nama wilayah"
          onChange={(e) => search(e.target.value)}
        />
      </div>

      <fieldset>
        <legend>{legend}</legend>
        {filtered.length === 0 ? (
          <p className="muted">
            {q
              ? 'Tidak ada wilayah yang cocok. Periksa ejaannya atau kosongkan pencarian.'
              : 'Belum ada wilayah pada tingkat ini.'}
          </p>
        ) : (
          <ul className="check-list">
            {filtered.map((r) => {
              const info = byCode.get(r.code);
              const isSelected = selected.includes(r.code);
              return (
                <li
                  key={r.code}
                  className={
                    [isSelected ? 'selected' : '', highlighted === r.code ? 'highlighted' : '']
                      .filter(Boolean)
                      .join(' ') || undefined
                  }
                  onMouseEnter={() => onHighlight?.(r.code)}
                  onMouseLeave={() => onHighlight?.(null)}
                >
                  <label>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggle(r.code)}
                      onFocus={() => onHighlight?.(r.code)}
                      onBlur={() => onHighlight?.(null)}
                    />
                    <span className="picker-name">{r.name}</span>
                    {info ? (
                      <span className="picker-meta">
                        <span className={info.level === 'lengkap' ? undefined : 'pill warn'}>
                          {LEVEL_MARK[info.level]}
                          {info.expected > 0 ? ` ${info.available}/${info.expected}` : ''}
                        </span>
                        {info.period ? <span className="picker-year">{info.period}</span> : null}
                      </span>
                    ) : null}
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </fieldset>
    </>
  );
}
