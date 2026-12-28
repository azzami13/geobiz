import Link from 'next/link';
import { DEMO_PRESETS } from '@geobiz/data-access';
import { computeIndicators } from '@geobiz/domain';
import type { ValueStatus } from '@geobiz/domain';
import { StatusBadge } from '../components/StatusBadge';
import { ValueCell } from '../components/ValueCell';
import { repo } from '../lib/repo';

const SHEET_INDICATOR = 'IND_FNB_COUNT';

const STATES: { status: ValueStatus; text: string }[] = [
  { status: 'VALID', text: 'Angkanya ada dan lolos pemeriksaan.' },
  { status: 'ZERO', text: 'Sumber mencatat memang tidak ada usaha.' },
  { status: 'MISSING', text: 'Sumber tidak memuat angka. Tidak dianggap nol.' },
  { status: 'STALE', text: 'Angkanya terlalu lama untuk ikut dinilai.' },
];

export default async function HomePage() {
  const regions = (await repo.listRegions()).filter((r) => r.geoLevel === 'REGENCY_CITY');
  const definitions = await repo.listDefinitions('cafe_restaurant');
  const values = await repo.getValues(regions.map((r) => r.code));
  const cells = computeIndicators(regions, definitions, values, new Date().getFullYear());
  const indicator = definitions.find((d) => d.id === SHEET_INDICATOR);
  const years = values.map((v) => v.referencePeriod.slice(0, 4)).sort();
  const nameOf = new Map(regions.map((r) => [r.code, r.name]));

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>Bandingkan wilayah untuk usaha kafe dan restoran.</h1>
          <p>
            Pilih beberapa wilayah, lihat angkanya beserta sumber dan tahunnya, lalu cek apakah
            perbandingannya adil. Kalau datanya belum memadai, kami menjelaskan alasannya, bukan
            memberi skor yang meragukan.
          </p>
          <div className="hero-actions">
            <Link className="btn" href="/analisis/baru">
              Mulai analisis
            </Link>
            <Link className="btn secondary" href="/jelajah">
              Jelajahi peta
            </Link>
          </div>
        </div>

        <figure className="data-sheet">
          <figcaption>
            <strong>{indicator?.nameId}</strong>
            <span>
              Cakupan saat ini: {regions.length} wilayah contoh, periode {years[0]} sampai{' '}
              {years.at(-1)}
            </span>
          </figcaption>
          <ul>
            {regions.map((r) => {
              const cell = cells.find(
                (c) => c.regionCode === r.code && c.indicatorId === SHEET_INDICATOR,
              );
              return cell ? (
                <li key={r.code}>
                  <span className="sheet-region">{r.name}</span>
                  <ValueCell cell={cell} />
                </li>
              ) : null;
            })}
          </ul>
        </figure>
      </section>

      <section className="split" aria-labelledby="baca-data">
        <div>
          <h2 id="baca-data">Cara membaca angka</h2>
          <p className="muted">
            Data hilang tidak sama dengan nol, jadi setiap angka menampilkan keadaannya.
          </p>
        </div>
        <ul className="state-legend">
          {STATES.map((s) => (
            <li key={s.status}>
              <StatusBadge status={s.status} />
              <p>{s.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="split" aria-labelledby="coba">
        <div>
          <h2 id="coba">Coba dengan data contoh</h2>
          <p className="muted">
            Tiap contoh menunjukkan apa yang terjadi saat data wilayah sebanding atau tidak.
          </p>
        </div>
        <ul className="preset-list">
          {DEMO_PRESETS.map((p) => (
            <li key={p.id}>
              <div>
                <strong>{p.title}</strong>
                <p className="muted">{p.expect}</p>
                <p className="small">{p.codes.map((c) => nameOf.get(c) ?? c).join(', ')}</p>
              </div>
              <Link
                className="btn secondary small-btn"
                href={`/analisis/baru?pilih=${p.codes.join(',')}`}
                aria-label={`Buka contoh: ${p.title}`}
              >
                Buka contoh
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="split" aria-labelledby="belum">
        <h2 id="belum">Yang belum tersedia</h2>
        <div>
          <p>
            Skor potensi belum aktif. Rumusnya masih disusun dan belum disetujui, dan seluruh angka
            di versi ini adalah data contoh. Hasil analisis baru dianggap dapat dipakai setelah data
            nyata lolos audit.
          </p>
          <p>
            <Link href="/data">Katalog sumber data</Link> memuat status audit tiap dataset.{' '}
            <Link href="/metode">Halaman metode</Link> menjelaskan tahap analisis dan apa yang tidak
            dijawab oleh skor.
          </p>
        </div>
      </section>
    </>
  );
}
