import type { DatasetInfo, IndicatorValue } from '@geobiz/domain';
import { formatNumber, formatUnit } from '../lib/format';
import { STATUS_LABEL } from '../lib/reason-text';
import { StatusIcon } from './StatusIcon';

/**
 * Satu sel nilai (CMP-03, FR-C01, FR-C03): angka + satuan + periode + ikon status berlabel
 * teks. Nilai mentah tidak pernah dirender; `MISSING` tampil sebagai penanda, bukan 0.
 */
export function ValueCell({
  cell,
  onInspect,
}: {
  cell: IndicatorValue;
  onInspect?: (cell: IndicatorValue) => void;
}) {
  const hasNumber =
    cell.value !== null &&
    (cell.status === 'VALID' || cell.status === 'ZERO' || cell.status === 'STALE');
  const inspectable = onInspect !== undefined;

  return (
    <span
      className={`cell ${cell.status}${inspectable ? ' inspectable' : ''}`}
      {...(inspectable
        ? {
            role: 'button',
            tabIndex: 0,
            onClick: () => onInspect?.(cell),
            onKeyDown: (e: React.KeyboardEvent) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onInspect?.(cell);
              }
            },
          }
        : {})}
    >
      {hasNumber && cell.value !== null ? (
        <>
          <span className="figure">
            <span className="num">{formatNumber(cell.value)}</span>{' '}
            <span className="unit">{formatUnit(cell.unit)}</span>
          </span>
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
      {inspectable ? <span className="sr-only">Buka sumber dan periode nilai ini</span> : null}
    </span>
  );
}

/** Daftar dataset yang dipakai, untuk panel provenance. */
export function datasetsFor(cell: IndicatorValue, datasets: readonly DatasetInfo[]): DatasetInfo[] {
  const codes = cell.datasetCode.split('+').filter((c) => c !== '');
  return datasets.filter((d) => codes.includes(d.code));
}
