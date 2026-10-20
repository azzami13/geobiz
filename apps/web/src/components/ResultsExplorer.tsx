'use client';

'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import type { RegionFeatureCollection } from '@geobiz/data-access';
import type { AnalysisResult, IndicatorValue } from '@geobiz/domain';
import { ComparisonTable } from './ComparisonTable';
import { ProvenancePanel } from './ProvenancePanel';
import { ScoreCard } from './ScoreCard';

const RegionMap = dynamic(() => import('./RegionMap'), {
  ssr: false,
  loading: () => (
    <p className="muted" style={{ padding: '1rem' }}>
      Memuat peta...
    </p>
  ),
});

/**
 * Peta dan tabel berdampingan dengan sorotan dua arah (FR-B07, PR-12).
 * Sel tabel yang diklik membuka panel provenance (CMP-05).
 */
export function ResultsExplorer({
  result,
  geojson,
  indicatorIds,
}: {
  result: AnalysisResult;
  geojson: RegionFeatureCollection;
  indicatorIds: readonly string[];
}) {
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [inspect, setInspect] = useState<{ cell: IndicatorValue; indicatorName: string } | null>(null);

  const valueStyles: Record<string, 'bernilai' | 'nol' | 'tanpa_data' | 'di_luar'> = {};
  for (const region of result.regions) {
    const countable = result.cells.filter(
      (c) => c.regionCode === region.code && (c.status === 'VALID' || c.status === 'ZERO'),
    );
    const missing = result.cells.filter(
      (c) => c.regionCode === region.code && c.status === 'MISSING',
    );
    if (countable.length === 0) valueStyles[region.code] = 'tanpa_data';
    else if (missing.length > 0) valueStyles[region.code] = 'nol';
    else valueStyles[region.code] = 'bernilai';
  }
  // Wilayah lain (di luar analisis) dibuat netral supaya mudah dibedakan.
  for (const feature of geojson.features) {
    if (!valueStyles[feature.properties.code]) {
      valueStyles[feature.properties.code] = 'di_luar';
    }
  }

  const geoLevel = result.geoLevel ?? result.regions[0]?.geoLevel ?? 'REGENCY_CITY';

  return (
    <div className="explorer">
      <div className="explorer-map">
        <div className="map-box">
          <RegionMap
            geojson={geojson}
            geoLevel={geoLevel}
            selected={[]}
            outlineCodes={result.regions.map((r) => r.code)}
            valueStyles={valueStyles}
            highlighted={highlighted}
            onHighlight={setHighlighted}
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
            <i style={{ background: '#d7dbde' }} />
            Di luar analisis
          </span>
          <span>
            <i style={{ background: '#e1a91a' }} />
            Disorot
          </span>
          <span>
            <i className="legend-line" />
            Garis tebal: ikut dianalisis
          </span>
        </div>
      </div>

      <div className="explorer-side">
        {result.status === 'SCORED' && result.scores ? (
          result.scores.map((s) => (
            <ScoreCard
              key={s.regionCode}
              score={s}
              regionName={result.regions.find((r) => r.code === s.regionCode)?.name ?? s.regionCode}
              methodLabel={
                result.method ? `${result.method.id} versi ${result.method.version}` : 'tanpa metode'
              }
            />
          ))
        ) : (
          <p className="muted">
            Skor tidak ditampilkan pada analisis ini. Alasannya ada di banner kelayakan di atas.
          </p>
        )}
      </div>

      <div className="explorer-table">
        <ComparisonTable
          result={result}
          indicatorIds={indicatorIds}
          highlighted={highlighted}
          onHighlight={setHighlighted}
          onInspect={(cell, indicatorName) => setInspect({ cell, indicatorName })}
        />
        {inspect ? (
          <aside className="prov-panel" aria-label="Sumber nilai">
            <button
              type="button"
              className="prov-close"
              onClick={() => setInspect(null)}
              aria-label="Tutup panel sumber"
            >
              Tutup
            </button>
            <ProvenancePanel
              cell={inspect.cell}
              datasets={result.datasets}
              indicatorName={inspect.indicatorName}
            />
          </aside>
        ) : null}
      </div>
    </div>
  );
}
