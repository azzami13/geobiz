import type { Metadata } from 'next';
import { listMethods } from '@geobiz/domain';

export const metadata: Metadata = { title: 'Metode dan penafian' };

/**
 * Metode dan penafian (SCR-09, FR-D08/D09). Menjelaskan empat tahap analisis, versi metode
 * yang berlaku, dan apa yang tidak dijawab oleh skor.
 */
export default function MethodPage() {
  const methods = listMethods();

  return (
    <>
      <h1>Metode dan penafian</h1>
      <p>
        GeoBiz Radar menilai apakah perbandingan antarwilayah layak dibaca. Urutan pemeriksaan
        disengaja: data diperiksa dulu, baru dihitung, lalu dinilai, lalu dijelaskan.
      </p>

      <h2>Empat tahap analisis</h2>
      <ol className="method-steps">
        <li>
          <strong>Kelayakan data.</strong> Semua wilayah harus satu tingkat geografis, definisi dan
          satuan sama, periode berselisih dalam toleransi, sumber sebanding, dan tidak ada nilai
          wajib yang hilang. Yang gagal dikeluarkan dari mode standar, bukan dihapus diam-diam.
        </li>
        <li>
          <strong>Perhitungan indikator.</strong> Nilai turunan dihitung dengan rumus tetap,
          misalnya kepadatan penduduk dan usaha per 10.000 penduduk. Pembagi nol tidak pernah
          menghasilkan angka tak terbatas.
        </li>
        <li>
          <strong>Penilaian.</strong> Skor hanya dihitung bila seluruh syarat terpenuhi: metode
          aktif, semua indikator wajib lolos, tidak ada data wajib yang hilang atau kedaluwarsa,
          sumbernya lolos audit, dan kelengkapan cukup.
        </li>
        <li>
          <strong>Penjelasan.</strong> Penjelasan memakai payload bukti yang sama dengan tabel. AI
          hanya menjelaskan, tidak menghitung dan tidak mengarang angka.
        </li>
      </ol>

      <h2>Versi metode</h2>
      {methods.length === 0 ? (
        <p className="muted">Belum ada metode yang terdaftar.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <caption className="sr-only">Daftar versi metode penilaian</caption>
            <thead>
              <tr>
                <th scope="col">Metode</th>
                <th scope="col">Versi</th>
                <th scope="col">Status</th>
                <th scope="col">Indikator wajib</th>
                <th scope="col">Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {methods.map((m) => {
                const params = (m.params ?? {}) as Record<string, unknown>;
                const required = Array.isArray(params.requiredIndicators)
                  ? (params.requiredIndicators as string[])
                  : [];
                return (
                  <tr key={`${m.id}-${m.version}`}>
                    <th scope="row">{m.id}</th>
                    <td>{m.version}</td>
                    <td>
                      <span className={`pill ${m.status === 'ACTIVE' ? '' : 'warn'}`}>
                        {m.status === 'ACTIVE'
                          ? 'Aktif'
                          : m.status === 'DRAFT'
                            ? 'Draft, belum disetujui'
                            : 'Ditarik'}
                      </span>
                    </td>
                    <td>{required.join(', ') || 'Belum ditetapkan'}</td>
                    <td>
                      {m.status === 'ACTIVE'
                        ? 'Dipakai untuk menghitung skor.'
                        : 'Belum dipakai. Skor dan peringkat tidak ditampilkan selama status ini.'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <h2>Apa yang tidak dijawab oleh skor</h2>
      <ul>
        <li>Skor tidak memperkirakan omzet, keuntungan, harga sewa, atau jumlah pengunjung.</li>
        <li>
          Skor tidak menebak data yang belum tersedia. Data yang hilang tetap ditandai hilang.
        </li>
        <li>
          Jumlah usaha yang banyak bisa berarti persaingan ketat sekaligus permintaan
          terkonsentrasi.
        </li>
        <li>Skor tidak menggantikan survei lapangan.</li>
      </ul>

      <h2>Penafian</h2>
      <p>
        Skor ini adalah alat penyaringan awal berdasarkan data publik yang tersedia. Skor bukan
        prediksi omzet, keuntungan, atau keberhasilan usaha. Lakukan survei lapangan sebelum
        mengambil keputusan.
      </p>
      <p className="muted small">
        Seluruh angka pada versi ini adalah data contoh (DEMO). Data contoh tidak pernah
        menghasilkan skor yang ditampilkan sebagai hasil bisnis tervalidasi.
      </p>
    </>
  );
}
