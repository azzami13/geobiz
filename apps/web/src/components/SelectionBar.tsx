import type { ReactNode } from 'react';
import { MAX_REGIONS, MIN_REGIONS } from '@geobiz/contracts';

/**
 * Ringkasan pilihan yang menempel di bawah panel, supaya wilayah terpilih dan aksi utama
 * selalu terlihat saat daftar digulir.
 */
export function SelectionBar({ names, action }: { names: readonly string[]; action: ReactNode }) {
  const hint =
    names.length < MIN_REGIONS
      ? `Pilih minimal ${MIN_REGIONS} wilayah untuk membandingkan.`
      : names.length > MAX_REGIONS
        ? `Maksimal ${MAX_REGIONS} wilayah. Kurangi pilihan untuk melanjutkan.`
        : names.join(', ');
  return (
    <div className="selection-bar">
      <p aria-live="polite">
        <strong>
          {names.length} dari {MAX_REGIONS} wilayah dipilih
        </strong>
        <span>{hint}</span>
      </p>
      {action}
    </div>
  );
}
