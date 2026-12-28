/** Legenda peta. Kelas `swatch` memakai warna dan arsir yang sama dengan `RegionMap`. */
const LABEL = {
  bernilai: 'Data lengkap',
  sebagian: 'Data sebagian',
  tanpa_data: 'Tidak ada data',
  di_luar: 'Di luar analisis',
  netral: 'Belum dipilih',
  dipilih: 'Dipilih',
} as const;

export function MapLegend({ items }: { items: readonly (keyof typeof LABEL)[] }) {
  return (
    <ul className="map-legend" aria-label="Legenda peta">
      {items.map((item) => (
        <li key={item}>
          <i className={`swatch ${item}`} aria-hidden="true" />
          {LABEL[item]}
        </li>
      ))}
    </ul>
  );
}
