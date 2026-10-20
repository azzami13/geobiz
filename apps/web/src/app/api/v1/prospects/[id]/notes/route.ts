import { NextResponse } from 'next/server';
import { CreateNoteSchema } from '@geobiz/contracts';
import { currentUser } from '../../../../../../lib/auth';
import { fail, failFrom } from '../../../../../../lib/api';
import { addNote, deleteNote, ownedProspect, updateNote } from '../../../../../../lib/prospects';

/** Catatan prospek (SRS FR-G03). */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) return fail('ERR-601', 'Masuk terlebih dahulu untuk menambah catatan.', 404);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail('ERR-001', 'Isi permintaan bukan JSON yang valid.', 400);
  }
  const parsed = CreateNoteSchema.safeParse(body);
  if (!parsed.success) {
    return fail('ERR-001', 'Catatan tidak boleh kosong dan maksimal 2000 karakter.', 400);
  }
  try {
    return NextResponse.json({ prospect: addNote(id, user.id, parsed.data.body) }, { status: 201 });
  } catch (error) {
    return failFrom(error);
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) return fail('ERR-601', 'Masuk terlebih dahulu untuk mengubah catatan.', 404);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail('ERR-001', 'Isi permintaan bukan JSON yang valid.', 400);
  }
  const parsed = CreateNoteSchema.safeParse(body);
  if (!parsed.success) {
    return fail('ERR-001', 'Catatan tidak boleh kosong dan maksimal 2000 karakter.', 400);
  }
  const noteId = new URL(req.url).searchParams.get('noteId') ?? '';
  try {
    return NextResponse.json({ prospect: updateNote(id, user.id, noteId, parsed.data.body) });
  } catch (error) {
    return failFrom(error);
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) return fail('ERR-601', 'Masuk terlebih dahulu untuk menghapus catatan.', 404);
  const noteId = new URL(req.url).searchParams.get('noteId') ?? '';
  try {
    ownedProspect(id, user.id);
    return NextResponse.json({ prospect: deleteNote(id, user.id, noteId) });
  } catch (error) {
    return failFrom(error);
  }
}
