import { NextResponse } from 'next/server';
import { fail } from '../../../../../lib/api';
import { getAnalysis } from '../../../../../lib/store';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const entry = getAnalysis(id);
  if (!entry) return fail('ERR-404', 'Analisis tidak ditemukan.', 404);
  return NextResponse.json({ id: entry.id, createdAt: entry.createdAt, analysis: entry.result });
}
