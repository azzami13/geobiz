import { NextResponse } from 'next/server';
import { CreateProspectSchema } from '@geobiz/contracts';
import { currentUser } from '../../../../lib/auth';
import { fail, failFrom } from '../../../../lib/api';
import { createProspect, listProspects } from '../../../../lib/prospects';

/** Daftar prospek milik pengguna (FR-G01) dan pembuatan prospek baru. */
export async function GET() {
  const user = await currentUser();
  if (!user) {
    return fail('ERR-601', 'Masuk terlebih dahulu untuk melihat prospek.', 404);
  }
  return NextResponse.json({ prospects: listProspects(user.id) });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) {
    return fail('ERR-601', 'Masuk terlebih dahulu untuk menyimpan prospek.', 404);
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail('ERR-001', 'Isi permintaan bukan JSON yang valid.', 400);
  }
  const parsed = CreateProspectSchema.safeParse(body);
  if (!parsed.success) {
    return fail('ERR-001', 'Data prospek tidak valid. Isi judul dan analisis.', 400);
  }
  try {
    const prospect = createProspect(user.id, parsed.data.analysisId, parsed.data.title);
    return NextResponse.json({ prospect }, { status: 201 });
  } catch (error) {
    return failFrom(error);
  }
}
