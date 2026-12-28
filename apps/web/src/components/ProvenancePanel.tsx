import type { DatasetInfo, IndicatorValue } from '@geobiz/domain';
import { formatDay, formatNumber, formatUnit } from '../lib/format';
import { AUDIT_LABEL } from '../lib/reason-text';
import { StatusBadge } from './StatusBadge';

/**
 * Panel provenance (CMP-05, FR-C01/C02/C04): dataset, penerbit, versi, periode referensi,
 * tanggal publikasi, tanggal akses, status audit, lisensi, dan atribusi. Tiga tanggal
 * dipisahkan agar tidak tertukar.
 */
export function ProvenancePanel({
  cell,
  datasets,
  indicatorName,
}: {
  cell: IndicatorValue;
  datasets: readonly DatasetInfo[];
  indicatorName: string;
}) {
  const codes = cell.datasetCode.split('+').filter((c) => c !== '');
  const used = datasets.filter((d) => codes.includes(d.code));

  return (
    <div className="provenance">
      <h4>{indicatorName}</h4>
      <dl className="prov-list">
        <dt>Nilai</dt>
        <dd>
          {cell.value === null
            ? 'Tidak tersedia'
            : `${formatNumber(cell.value)} ${formatUnit(cell.unit)}`}{' '}
          <StatusBadge status={cell.status} />
        </dd>
        <dt>Periode referensi</dt>
        <dd>{cell.referencePeriod || 'Tidak ada'}</dd>
        {used.map((d) => (
          <div key={d.code} className="prov-dataset">
            <dt>Dataset</dt>
            <dd>
              {d.title} ({d.code})
            </dd>
            <dt>Penerbit</dt>
            <dd>{d.publisher}</dd>
            <dt>Versi</dt>
            <dd>{d.referencePeriod}</dd>
            <dt>Tanggal publikasi</dt>
            <dd>{d.publishedAt ? formatDay(d.publishedAt) : 'Tidak dicatat'}</dd>
            <dt>Tanggal diakses</dt>
            <dd>{formatDay(d.accessedAt)}</dd>
            <dt>Status audit</dt>
            <dd>
              <span className={`pill ${d.auditStatus === 'ACCEPTED' ? '' : 'warn'}`}>
                {AUDIT_LABEL[d.auditStatus] ?? d.auditStatus}
              </span>
            </dd>
            <dt>Lisensi</dt>
            <dd>{d.license}</dd>
            <dt>Atribusi</dt>
            <dd>{d.attribution}</dd>
            {d.limitations ? (
              <>
                <dt>Batasan</dt>
                <dd>{d.limitations}</dd>
              </>
            ) : null}
          </div>
        ))}
      </dl>
    </div>
  );
}
