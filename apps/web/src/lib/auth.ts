import { cookies } from 'next/headers';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/**
 * Autentikasi prototipe (SRS FR-H01..FR-H04; metode [T: OQ-05]).
 * Penyimpanan di memori proses, sehingga akun hilang saat server dimulai ulang.
 * Kata sandi disimpan sebagai hash scrypt dengan garam acak (NFR-S04).
 * Implementasi production (Auth.js + Postgres) menyusul pada BL-120.
 */

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

interface StoredUser extends SessionUser {
  salt: string;
  hash: string;
}

const SESSION_COOKIE = 'geobiz_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

const g = globalThis as unknown as {
  __geobizUsers?: Map<string, StoredUser>;
  __geobizSessions?: Map<string, { userId: string; expiresAt: number }>;
};

const users = (g.__geobizUsers ??= new Map<string, StoredUser>());
const sessions = (g.__geobizSessions ??= new Map<string, { userId: string; expiresAt: number }>());

function hashPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString('hex');
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Membuat pengguna baru. Email ganda ditolak. */
export function registerUser(name: string, email: string, password: string): SessionUser {
  const key = normalizeEmail(email);
  for (const u of users.values()) {
    if (u.email === key) {
      throw new Error('EMAIL_TAK_TERSEDIA');
    }
  }
  const salt = randomBytes(16).toString('hex');
  const user: StoredUser = {
    id: randomBytes(8).toString('hex'),
    name: name.trim(),
    email: key,
    salt,
    hash: hashPassword(password, salt),
  };
  users.set(user.id, user);
  return { id: user.id, name: user.name, email: user.email };
}

/**
 * Memeriksa kredensial. Pesan galat sengaja sama untuk email tidak terdaftar dan
 * kata sandi salah, agar tidak membocorkan email yang terdaftar (SRS 4.8).
 */
export function verifyUser(email: string, password: string): SessionUser | null {
  const key = normalizeEmail(email);
  const user = [...users.values()].find((u) => u.email === key);
  if (!user) {
    // Tetap melakukan kerja bobot agar waktu respons tidak membeda-bedakan.
    hashPassword(password, 'dummy-salt');
    return null;
  }
  const candidate = Buffer.from(hashPassword(password, user.salt), 'hex');
  const stored = Buffer.from(user.hash, 'hex');
  if (candidate.length !== stored.length || !timingSafeEqual(candidate, stored)) return null;
  return { id: user.id, name: user.name, email: user.email };
}

export function createSession(userId: string): string {
  const token = randomBytes(24).toString('hex');
  sessions.set(token, { userId, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

export function destroySession(token: string): void {
  sessions.delete(token);
}

export function userForToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }
  const user = users.get(session.userId);
  if (!user) return null;
  return { id: user.id, name: user.name, email: user.email };
}

/** Pengguna aktif pada permintaan berjalan. Dibaca server-side pada setiap halaman. */
export async function currentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  return userForToken(store.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
    secure: process.env.NODE_ENV === 'production',
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Penghapusan akun menyeluruh: sesi dibatalkan dan catatan ikut terhapus (FR-H04). */
export async function deleteAccount(userId: string): Promise<void> {
  for (const [token, session] of sessions) {
    if (session.userId === userId) sessions.delete(token);
  }
  users.delete(userId);
}

/** Pengenal Nonce untuk form, mencegah kiriman ulang sederhana (prototipe). */
export function nonce(): string {
  return createHash('sha256').update(randomBytes(16)).digest('hex').slice(0, 16);
}
