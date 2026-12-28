import type { Metadata } from 'next';
import Link from 'next/link';
import { DEMO_GEOJSON } from '@geobiz/data-access';
import { RadiusExplorer } from '../../components/RadiusExplorer';
import { RegionExplorer } from '../../components/RegionExplorer';
import { computeAvailability } from '../../lib/availability';
import { repo } from '../../lib/repo';

export const metadata: Metadata = { title: 'Jelajah peta' };

/**
 * Jelajah peta (SCR-02, FR-A01..A07). Tampilan awal adalah peta OSM dengan radius. Data contoh
 * dipisah karena koordinatnya fiktif dan tidak boleh tampak seperti wilayah nyata: peta wilayah, pencarian, pemilihan, dan lencana
 * ketersediaan data. Daftar wilayah di samping peta adalah alternatif yang setara (UX-A04).
 */
export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ tampilan?: string }>;
}) {
  const { tampilan } = await searchParams;
  const showData = tampilan === 'data';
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
      <header className="page-head explore-head">
        <div>
          <h1>Jelajahi wilayah</h1>
          <p>
            {showData
              ? 'Lihat wilayah mana yang datanya lengkap dan mana yang belum. Wilayah berarsir berarti datanya hanya sebagian atau tidak ada sama sekali.'
              : 'Pilih titik di peta, lalu atur radius untuk melihat seberapa luas jangkauannya.'}
          </p>
        </div>
        <nav className="seg" aria-label="Jenis tampilan">
          <Link href="/jelajah" aria-current={!showData}>
            Peta dan radius
          </Link>
          <Link href="/jelajah?tampilan=data" aria-current={showData}>
            Data wilayah contoh
          </Link>
        </nav>
      </header>
      {showData ? (
        <RegionExplorer
          regions={regions}
          geojson={DEMO_GEOJSON}
          availability={availability}
          businessPointsAllowed={false}
          businessPointsReason="Dataset titik usaha belum lolos pemeriksaan kualitas, jadi layer ini belum ditampilkan."
        />
      ) : (
        <RadiusExplorer />
      )}
    </>
  );
}
