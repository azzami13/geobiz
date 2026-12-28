import type { Metadata } from 'next';
import { DEMO_GEOJSON } from '@geobiz/data-access';
import { RegionExplorer } from '../../components/RegionExplorer';
import { computeAvailability } from '../../lib/availability';
import { repo } from '../../lib/repo';

export const metadata: Metadata = { title: 'Jelajah peta' };

/**
 * Jelajah peta (SCR-02, FR-A01..A07): peta wilayah, pencarian, pemilihan, dan lencana
 * ketersediaan data. Daftar wilayah di samping peta adalah alternatif yang setara (UX-A04).
 */
export default async function ExplorePage() {
  const regions = await repo.listRegions();
  const definitions = await repo.listDefinitions('cafe_restaurant');
  const datasets = await repo.listDatasets();
  const values = await repo.getValues(regions.map((r) => r.code));
  const audited = new Set(
    datasets
      .filter((d) => d.auditStatus === 'ACCEPTED' || d.auditStatus === 'CONDITIONAL')
      .map((d) => d.code),
  );
  const availability = computeAvailability(
    regions,
    definitions,
    values,
    audited,
    new Date().getFullYear(),
  );

  return (
    <>
      <h1>Jelajahi wilayah</h1>
      <p>
        Lihat wilayah mana yang datanya lengkap dan mana yang belum. Wilayah berarsir berarti
        datanya hanya sebagian atau tidak ada sama sekali.
      </p>
      <RegionExplorer
        regions={regions}
        geojson={DEMO_GEOJSON}
        availability={availability}
        businessPointsAllowed={false}
        businessPointsReason="Dataset titik usaha belum lolos pemeriksaan kualitas, jadi layer ini belum ditampilkan."
      />
    </>
  );
}
