import type { AnalysisResult, IndicatorValue } from '@geobiz/domain';
import { ValueCell } from './ValueCell';

/**
 * Tabel perbandingan (CMP-07, FR-B04). Setiap sel adalah ValueCell dengan nilai, satuan,
 * periode, dan ikon status berlabel teks. Baris wilayah dapat disorot, dan sorotan itu
 * disinkronkan dua arah dengan peta (FR-B07).
 */
export function ComparisonTable({
  result,
  indicatorIds,
  highlighted,
  onHighlight,
  onInspect,
}: {
  result: AnalysisResult;
  indicatorIds: readonly string[];
  highlighted?: string | null;
  onHighlight?: (regionCode: string | null) => void;
  onInspect?: (cell: IndicatorValue, indicatorName: string) => void;
}) {
  const shown = result.indicators.filter((i) => indicatorIds.includes(i.id));
  if (shown.length === 0) {
    return (
      <p className="muted">
        Belum ada indikator yang lolos keterbandingan. Pilih mode semua data untuk melihat angka
        yang tersedia.
      </p>
    );
  }
  return (
    <div className="table-wrap">
      <table>
        <caption className="sr-only">Perbandingan indikator antarwilayah</caption>
        <thead>
          <tr>
            <th scope="col">Indikator</th>
            {result.regions.map((r) => (
              <th scope="col" key={r.code}>
                {r.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((ind) => (
            <tr key={ind.id}>
              <th scope="row">
                {ind.nameId}
                <br />
                <span className="muted small" style={{ fontWeight: 400 }}>
                  Satuan: {ind.unit}
                </span>
                {ind.limitation ? (
                  <>
                    <br />
                    <span className="muted small" style={{ fontWeight: 400 }}>
                      {ind.limitation}
                    </span>
                  </>
                ) : null}
              </th>
              {result.regions.map((r) => {
                const cell = result.cells.find(
                  (c) => c.regionCode === r.code && c.indicatorId === ind.id,
                );
                return (
                  <td
                    key={r.code}
                    className={highlighted === r.code ? 'row-highlight' : undefined}
                    onMouseEnter={() => onHighlight?.(r.code)}
                    onMouseLeave={() => onHighlight?.(null)}
                  >
                    {cell ? (
                      <ValueCell cell={cell} onInspect={onInspect ? (c) => onInspect(c, ind.nameId) : undefined} />
                    ) : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
