import type { IndicatorValue } from '@geobiz/domain';
import { formatNumber } from '../lib/format';
import { STATUS_LABEL } from '../lib/reason-text';
import { StatusIcon } from './StatusIcon';

/** Satu sel nilai: angka + satuan + periode + status berlabel teks (FR-C01, FR-C03). */
export function ValueCell({ cell }: { cell: IndicatorValue }) {
  const hasNumber =
    cell.value !== null &&
    (cell.status === 'VALID' || cell.status === 'ZERO' || cell.status === 'STALE');
  return (
    <span className={`cell ${cell.status}`}>
      {hasNumber && cell.value !== null ? (
        <>
          <span className="num">{formatNumber(cell.value)}</span>{' '}
          <span className="unit">{cell.unit}</span>
          <br />
          <span className="period">Periode {cell.referencePeriod}</span>
        </>
      ) : cell.status === 'INVALID' && cell.referencePeriod ? (
        <span className="period">Periode {cell.referencePeriod}</span>
      ) : null}
      <span className="state">
        <StatusIcon status={cell.status} />
        {STATUS_LABEL[cell.status]}
      </span>
      {cell.note && cell.status !== 'VALID' && cell.status !== 'ZERO' ? (
        <span className="note muted">{cell.note}</span>
      ) : null}
    </span>
  );
}
