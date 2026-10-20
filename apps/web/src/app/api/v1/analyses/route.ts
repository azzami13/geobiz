import { NextResponse } from 'next/server';
import { AnalysisRequestSchema } from '@geobiz/contracts';
import { createAnalysis } from '../../../../lib/analysis-service';
import { fail, failFrom } from '../../../../lib/api';
import { repo } from '../../../../lib/repo';

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail('ERR-001', 'Isi permintaan bukan JSON yang valid.', 400);
  }
  const parsed = AnalysisRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      'ERR-001',
      'Permintaan tidak valid. Periksa skenario, tingkat, dan daftar wilayah.',
      400,
      parsed.error.flatten(),
    );
  }
  try {
    const stored = await createAnalysis(repo, parsed.data);
    return NextResponse.json(
      { id: stored.id, createdAt: stored.createdAt, analysis: stored.result },
      { status: 201 },
    );
  } catch (error) {
    return failFrom(error);
  }
}
