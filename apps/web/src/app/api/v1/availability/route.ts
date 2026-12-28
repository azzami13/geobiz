import { NextResponse } from 'next/server';
import { computeAvailability } from '../../../../lib/availability';
import { repo } from '../../../../lib/repo';

/** Ketersediaan data per wilayah (SRS FR-A04). */
export async function GET() {
  const [regions, definitions, datasets, values] = await Promise.all([
    repo.listRegions(),
    repo.listDefinitions('cafe_restaurant'),
    repo.listDatasets(),
    repo.getValues((await repo.listRegions()).map((r) => r.code)),
  ]);
  const audited = new Set(
    datasets
      .filter((d) => d.auditStatus === 'ACCEPTED' || d.auditStatus === 'CONDITIONAL')
      .map((d) => d.code),
  );
  return NextResponse.json({
    availability: computeAvailability(
      regions,
      definitions,
      values,
      audited,
      new Date().getFullYear(),
    ),
  });
}
