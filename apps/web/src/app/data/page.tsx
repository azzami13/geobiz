import type { Metadata } from 'next';
import { AUDIT_LABEL } from '../../lib/reason-text';
import { repo } from '../../lib/repo';

export const metadata: Metadata = { title: 'Katalog sumber data' };

/**
 * Katalog sumber data (SCR-08, FR-C05, FR-A07). Dataset berstatus belum diaudit atau
 * ditolak ditampilkan dengan label dan tidak bisa dipakai untuk analisis.
 */
export default async function DataCatalogPage() {
  const datasets = await repo.listDatasets();

  return (
    <>
      <h1>Katalog sumber data</h1>
      <p className="muted">
        Setiap angka di aplikasi ini berasal dari salah satu dataset di bawah. Status audit
        menjelaskan apakah sebuah sumber sudah diperiksa kualitasnya atau belum.
      </p>

      <div className="table-wrap">
        <table>
          <caption className="sr-only">Daftar dataset, periode, status audit, dan lisensi</caption>
          <thead>
            <tr>
              <th scope="col">Dataset</th>
              <th scope="col">Penerbit</th>
              <th scope="col">Periode</th>
              <th scope="col">Status audit</th>
              <th scope="col">Lisensi dan batasan</th>
              <th scope="col">Dipakai di analisis?</th>
            </tr>
          </thead>
          <tbody>
            {datasets.map((d) => {
              const usable = d.auditStatus === 'ACCEPTED' || d.auditStatus === 'CONDITIONAL';
              return (
                <tr key={d.code}>
                  <th scope="row">
                    {d.title}
                    <br />
                    <small>{d.code}</small>
                  </th>
                  <td>{d.publisher}</td>
                  <td>{d.referencePeriod}</td>
                  <td>
                    <span className={`pill ${usable ? '' : 'warn'}`}>
                      {AUDIT_LABEL[d.auditStatus] ?? d.auditStatus}
                    </span>
                  </td>
                  <td>
                    {d.license}
                    {d.limitations ? (
                      <>
                        <br />
                        <small>{d.limitations}</small>
                      </>
                    ) : null}
                  </td>
                  <td>{usable ? 'Bisa' : 'Tidak, belum lolos audit'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>Cara status audit dibaca</h2>
      <ul>
        <li>
          <strong>Diterima</strong>: sudah diperiksa dan boleh dipakai pada analisis standar.
        </li>
        <li>
          <strong>Bersyarat</strong>: boleh dipakai, tapi batasan sumber ditampilkan dekat hasil.
        </li>
        <li>
          <strong>Belum diaudit</strong>: belum diperiksa. Nilainya tampil di mode eksploratif, tapi
          tidak bisa masuk penilaian.
        </li>
        <li>
          <strong>Perlu perbaikan</strong> atau <strong>Ditolak</strong>: tidak dipakai untuk
          penilaian, dan alasannya ditampilkan.
        </li>
      </ul>
    </>
  );
}
