import { NextResponse } from 'next/server';
import { repo } from '../../../../lib/repo';

/** Katalog sumber data (SRS FR-C05, SCR-08). */
export async function GET() {
  const datasets = await repo.listDatasets();
  return NextResponse.json({ datasets });
}
