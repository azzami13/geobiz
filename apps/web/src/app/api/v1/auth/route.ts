import { NextResponse } from 'next/server';
import { LoginSchema, RegisterSchema } from '@geobiz/contracts';
import {
  clearSessionCookie,
  createSession,
  currentUser,
  registerUser,
  setSessionCookie,
  verifyUser,
} from '../../../../lib/auth';
import { fail } from '../../../../lib/api';

/**
 * Autentikasi (SRS FR-H01, FR-H02). Metode [T: OQ-05]; prototipe memakai email dan
 * kata sandi dengan sesi cookie HttpOnly.
 */
export async function GET() {
  const user = await currentUser();
  return NextResponse.json({ user });
}

export async function POST(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get('mode') ?? 'login';

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail('ERR-001', 'Isi permintaan bukan JSON yang valid.', 400);
  }

  if (mode === 'register') {
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return fail('ERR-001', 'Periksa nama, email, dan kata sandi minimal 8 karakter.', 400);
    }
    try {
      const user = registerUser(parsed.data.name, parsed.data.email, parsed.data.password);
      await setSessionCookie(createSession(user.id));
      return NextResponse.json({ user }, { status: 201 });
    } catch (error) {
      if (error instanceof Error && error.message === 'EMAIL_TAK_TERSEDIA') {
        return fail('ERR-001', 'Email itu sudah terdaftar. Coba masuk saja.', 409);
      }
      throw error;
    }
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return fail('ERR-001', 'Periksa email dan kata sandi minimal 8 karakter.', 400);
  }
  const user = verifyUser(parsed.data.email, parsed.data.password);
  if (!user) {
    // Pesan sama untuk email tidak terdaftar dan kata sandi salah.
    return fail('ERR-001', 'Email atau kata sandi tidak cocok.', 401);
  }
  await setSessionCookie(createSession(user.id));
  return NextResponse.json({ user });
}

export async function DELETE() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
