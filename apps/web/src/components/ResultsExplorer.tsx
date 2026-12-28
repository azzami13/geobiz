'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import type { RegionFeatureCollection } from '@geobiz/data-access';
import type { AnalysisResult, IndicatorValue } from '@geobiz/domain';
import { ComparisonTable } from './ComparisonTable';
import { MapLegend } from './MapLegend';
import { ProvenancePanel } from './ProvenancePanel';
import type { RegionStyle } from './RegionMap';
import { ScoreCard } from './ScoreCard';

const RegionMap = dynamic(() => import('./RegionMap'), {
  ssr: false,
  loading: () => <p className="map-loading">Memuat peta...</p>,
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
  const [inspect, setInspect] = useState<{ cell: IndicatorValue; indicatorName: string } | null>(
    null,
  );

  const valueStyles: Record<string, RegionStyle> = {};
  for (const region of result.regions) {
    const countable = result.cells.filter(
      (c) => c.regionCode === region.code && (c.status === 'VALID' || c.status === 'ZERO'),
    );
    const applicable = result.cells.filter(
      (c) => c.regionCode === region.code && c.status !== 'NOT_APPLICABLE',
    );
    if (countable.length === 0) valueStyles[region.code] = 'tanpa_data';
    else if (countable.length < applicable.length) valueStyles[region.code] = 'sebagian';
    else valueStyles[region.code] = 'bernilai';
  }
  // Wilayah lain (di luar analisis) dibuat netral supaya mudah dibedakan.
  for (const feature of geojson.features) {
    if (!valueStyles[feature.properties.code]) {
      valueStyles[feature.properties.code] = 'di_luar';
    }
  }

  const geoLevel = result.geoLevel ?? result.regions[0]?.geoLevel ?? 'REGENCY_CITY';

  const scores = result.status === 'SCORED' ? result.scores : null;

  return (
    <>
      {scores ? (
        <div className="score-row">
          {scores.map((s) => (
            <ScoreCard
              key={s.regionCode}
              score={s}
              regionName={result.regions.find((r) => r.code === s.regionCode)?.name ?? s.regionCode}
              methodLabel={
                result.method
                  ? `${result.method.id} versi ${result.method.version}`
                  : 'tanpa metode'
              }
            />
          ))}
        </div>
      ) : null}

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
          <MapLegend items={['bernilai', 'sebagian', 'tanpa_data', 'di_luar']} />
          <p className="muted small">
            Tunjuk wilayah di peta untuk menyorot kolomnya di tabel, dan sebaliknya.
          </p>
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
          ) : (
            <p className="muted small table-hint">
              Klik sebuah angka untuk melihat sumber, periode, dan status auditnya.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
