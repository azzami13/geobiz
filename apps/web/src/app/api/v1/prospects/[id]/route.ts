import { NextResponse } from 'next/server';
import { UpdateProspectSchema } from '@geobiz/contracts';
import { currentUser } from '../../../../../lib/auth';
import { fail, failFrom } from '../../../../../lib/api';
import { deleteProspect, ownedProspect, updateProspect } from '../../../../../lib/prospects';

/**
 * Detail prospek. Akses diperiksa di server pada setiap permintaan (NFR-S01, NFR-S02);
 * prospek milik orang lain diperlakukan tidak ada (ERR-601).
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) return fail('ERR-601', 'Masuk terlebih dahulu untuk membuka prospek.', 404);
  try {
    return NextResponse.json({ prospect: ownedProspect(id, user.id) });
  } catch (error) {
    return failFrom(error);
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) return fail('ERR-601', 'Masuk terlebih dahulu untuk mengubah prospek.', 404);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail('ERR-001', 'Isi permintaan bukan JSON yang valid.', 400);
  }
  const parsed = UpdateProspectSchema.safeParse(body);
  if (!parsed.success) {
    return fail('ERR-001', 'Perubahan tidak valid. Status harus salah satu dari daftar yang tersedia.', 400);
  }
  try {
    return NextResponse.json({ prospect: updateProspect(id, user.id, parsed.data) });
  } catch (error) {
    return failFrom(error);
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) return fail('ERR-601', 'Masuk terlebih dahulu untuk menghapus prospek.', 404);
  try {
    deleteProspect(id, user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failFrom(error);
  }
}
