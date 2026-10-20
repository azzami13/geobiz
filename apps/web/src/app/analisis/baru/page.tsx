import type { Metadata } from 'next';
import { DEMO_GEOJSON, DEMO_PRESETS } from '@geobiz/data-access';
import { AnalysisSetup } from '../../../components/AnalysisSetup';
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

  return (
    <>
      <h1>Pilih wilayah yang ingin dibandingkan</h1>
      <p>
        Skenario: kafe dan restoran. Klik wilayah di peta atau centang di daftar. Hasil akan
        menunjukkan apakah datanya cukup sebanding untuk dinilai.
      </p>
      <AnalysisSetup
        regions={regions}
        geojson={DEMO_GEOJSON}
        presets={DEMO_PRESETS}
        initialCodes={initial}
      />
    </>
  );
}
