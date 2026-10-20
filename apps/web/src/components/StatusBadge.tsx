import type { ValueStatus } from '@geobiz/domain';
import { STATUS_LABEL } from '../lib/reason-text';
import { StatusIcon } from './StatusIcon';

/**
 * Lencana status nilai (CMP-04). Enam status, selalu ikon plus label teks supaya
 * makna tidak bergantung pada warna saja (UX-A03).
 */
export function StatusBadge({ status, compact = false }: { status: ValueStatus; compact?: boolean }) {
  return (
    <span className={`badge ${status}`}>
      <StatusIcon status={status} />
      {!compact ? STATUS_LABEL[status] : null}
      {compact ? <span className="sr-only">{STATUS_LABEL[status]}</span> : null}
    </span>
  );
}
