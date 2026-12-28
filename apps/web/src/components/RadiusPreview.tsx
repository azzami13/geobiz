import { circleAreaKm2, formatArea, formatDistance } from '../lib/geo';

const SIZE = 220;
const OUTER = 92;

/**
 * Pratinjau jangkauan: lingkaran radius dan jarak pembanding digambar berskala, bersama
 * ukuran masing-masing. Tidak bergantung pada peta, jadi tetap terbaca saat peta gagal dimuat.
 */
export function RadiusPreview({ radius, rings }: { radius: number; rings: readonly number[] }) {
  const largest = Math.max(radius, ...rings);
  const rows = [
    { meters: radius, main: true },
    ...rings.map((meters) => ({ meters, main: false })),
  ].sort((a, b) => a.meters - b.meters);
  const scaled = (meters: number) => Math.max(3, (meters / largest) * OUTER);
  const c = SIZE / 2;

  return (
    <section className="radius-preview" aria-labelledby="pratinjau">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
        {[...rows].reverse().map((r) => (
          <circle
            key={r.meters}
            className={r.main ? 'main' : undefined}
            cx={c}
            cy={c}
            r={scaled(r.meters)}
          />
        ))}
        <line x1={c} y1={c} x2={c + scaled(radius)} y2={c} />
        <circle className="dot" cx={c} cy={c} r="4" />
      </svg>
      <div>
        <h2 id="pratinjau">Pratinjau jangkauan</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">Radius</th>
              <th scope="col">Lebar</th>
              <th scope="col">Luas</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.meters} className={r.main ? 'main' : undefined}>
                <th scope="row">
                  {formatDistance(r.meters)}
                  <span>{r.main ? 'Radius Anda' : 'Pembanding'}</span>
                </th>
                <td>{formatDistance(r.meters * 2)}</td>
                <td>{formatArea(circleAreaKm2(r.meters))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted small">
          Jarak dihitung garis lurus, bukan jarak tempuh di jalan. Jumlah usaha di dalam radius
          belum ditampilkan karena data titik usaha belum tersedia.
        </p>
      </div>
    </section>
  );
}
