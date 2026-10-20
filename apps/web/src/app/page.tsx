import Link from 'next/link';
import { DEMO_PRESETS } from '@geobiz/data-access';
import type { IndicatorValue } from '@geobiz/domain';
import { ValueCell } from '../components/ValueCell';

const sample = (over: Partial<IndicatorValue>): IndicatorValue => ({
  regionCode: 'contoh',
  indicatorId: 'IND_FNB_COUNT',
  value: 620,
  unit: 'usaha',
  referencePeriod: '2023',
  status: 'VALID',
  datasetCode: 'DEMO',
  ...over,
});

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <h1>Bandingkan wilayah untuk usaha kafe dan restoran.</h1>
        <p>
          Pilih beberapa wilayah, lihat angka yang tersedia beserta sumber dan tahunnya, lalu cek
          apakah perbandingannya adil. Kalau datanya belum memadai, kami menjelaskan alasannya,
          bukan memberi skor yang meragukan.
        </p>
        <p className="hero-actions">
          <Link className="btn" href="/analisis/baru">
            Mulai analisis
          </Link>
          <Link className="btn secondary" href="/jelajah">
            Jelajahi peta
          </Link>
        </p>
      </section>

      <section aria-labelledby="baca-data">
        <h2 id="baca-data">Cara membaca angka di sini</h2>
        <p>
          Data hilang tidak sama dengan nol. Setiap angka selalu menampilkan keadaannya, jadi Anda
          bisa membedakan wilayah yang memang tidak punya usaha dari wilayah yang datanya tidak
          tercatat.
        </p>
        <div className="state-legend">
          <div>
            <ValueCell cell={sample({})} />
            <p>Angka tersedia dan lolos pemeriksaan.</p>
          </div>
          <div>
            <ValueCell cell={sample({ value: 0, status: 'ZERO' })} />
            <p>Nol yang sah: sumber mencatat tidak ada usaha.</p>
          </div>
          <div>
            <ValueCell
              cell={sample({
                value: null,
                status: 'MISSING',
                referencePeriod: '',
                note: 'Tidak ada data pada sumber.',
              })}
            />
            <p>Sumber tidak memuat angka. Tidak dianggap nol.</p>
          </div>
          <div>
            <ValueCell cell={sample({ referencePeriod: '2019', status: 'STALE' })} />
            <p>Datanya terlalu lama untuk dinilai.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="coba">
        <h2 id="coba">Coba dengan data contoh</h2>
        <p className="muted">
          Setiap contoh menunjukkan perilaku yang berbeda saat datanya tidak sebanding. Jalankan
          analisisnya untuk melihat alasannya.
        </p>
        <ul className="preset-list">
          {DEMO_PRESETS.map((p) => (
            <li key={p.id}>
              <div>
                <strong>{p.title}</strong>
                <br />
                <span className="muted">{p.expect}</span>
              </div>
              <Link className="btn secondary" href={`/analisis/baru?pilih=${p.codes.join(',')}`}>
                Buka contoh
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="belum">
        <h2 id="belum">Yang belum tersedia</h2>
        <p>
          Skor potensi belum aktif. Rumusnya masih disusun dan belum disetujui, dan seluruh angka di
          versi ini adalah data contoh. Hasil analisis baru dianggap dapat dipakai setelah data
          nyata lolos audit.
        </p>
        <ul>
          <li>
            <Link href="/data">Katalog sumber data</Link> memuat status audit tiap dataset beserta
            keterbatasannya.
          </li>
          <li>
            <Link href="/metode">Halaman metode</Link> menjelaskan empat tahap analisis dan apa yang
            tidak dijawab oleh skor.
          </li>
        </ul>
      </section>
    </>
  );
}
