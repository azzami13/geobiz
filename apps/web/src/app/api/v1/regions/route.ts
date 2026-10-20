import { NextResponse } from 'next/server';
import { repo } from '../../../../lib/repo';

export async function GET() {
  return NextResponse.json({ regions: await repo.listRegions() });
}
