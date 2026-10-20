import type { ReactNode } from 'react';

/**
 * Komponen keadaan seragam (CMP-12, IF-UI02): memuat, kosong, galat, dan data tidak memadai.
 * Setiap state memberi penjelasan dan langkah berikutnya, bukan pesan teknis saja.
 */
export type StateKind = 'loading' | 'empty' | 'error' | 'insufficient';

interface Props {
  kind: StateKind;
  title: string;
  description?: string;
  action?: ReactNode;
  code?: string;
}

export function StateView({ kind, title, description, action, code }: Props) {
  return (
    <div className={`state-view ${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <p className="state-view-title">{title}</p>
      {description ? <p className="state-view-desc">{description}</p> : null}
      {code ? <p className="state-view-code">Kode: {code}</p> : null}
      {action ? <div className="state-view-action">{action}</div> : null}
    </div>
  );
}

export function SkeletonRows({ rows = 3 }: { rows?: number }) {
  return (
    <div className="skeleton" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} className="skeleton-row" />
      ))}
    </div>
  );
}
