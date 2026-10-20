import { NextResponse } from 'next/server';
import { fail } from '../../../../../../lib/api';
import { createExplanation } from '../../../../../../lib/explanation';
import { resolveProvider } from '../../../../../../lib/explanation-provider';
import { getAnalysis } from '../../../../../../lib/store';

/**
 * Membuat penjelasan hasil analisis (SRS FR-E). Kegagalan AI tidak menggagalkan analisis
 * inti; hasil memakai penjelasan templat dengan penanda fallback (ERR-301).
 */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const entry = getAnalysis(id);
  if (!entry) return fail('ERR-404', 'Analisis tidak ditemukan.', 404);

  const explanation = await createExplanation(entry.result, resolveProvider());
  return NextResponse.json(explanation);
}
