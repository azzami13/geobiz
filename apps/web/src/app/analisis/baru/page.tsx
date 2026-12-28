import type { Metadata } from 'next';
import { DEMO_GEOJSON, DEMO_PRESETS } from '@geobiz/data-access';
import { AnalysisSetup } from '../../../components/AnalysisSetup';
import { computeAvailability } from '../../../lib/availability';
import { repo } from '../../../lib/repo';

export const metadata: Metadata = { title: 'Analisis baru' };

export default async function NewAnalysisPage({
  searchParams,
}: {
  searchParams: Promise<{ pilih?: string }>;
}) {
  const { pilih } = await searchParams;
  const regions = await repo.listRegions();
  const known = new Set(regions.map((r) => r.code));
  const initial = (pilih ?? '')
    .split(',')
    .map((c) => c.trim())
    .filter((c) => known.has(c));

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
      <h1>Pilih wilayah yang ingin dibandingkan</h1>
      <p>
        Skenario: kafe dan restoran. Pilih wilayah dari peta atau dari daftar. Hasil akan
        menunjukkan apakah datanya cukup sebanding untuk dinilai.
      </p>
      <AnalysisSetup
        regions={regions}
        geojson={DEMO_GEOJSON}
        presets={DEMO_PRESETS}
        initialCodes={initial}
        availability={availability}
      />
    </>
  );
}
