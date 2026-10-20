import { NextResponse } from 'next/server';
import type { ApiError, ErrorCode } from '@geobiz/contracts';
import { AppError } from './errors';

/** Format galat tunggal (SDD 9). Pesan berbahasa Indonesia dan tanpa detail internal. */
export function fail(code: ErrorCode, message: string, status: number, details?: unknown) {
  const body: ApiError = {
    error: { code, message, ...(details !== undefined ? { details } : {}) },
  };
  return NextResponse.json(body, { status });
}

export function failFrom(error: unknown) {
  if (error instanceof AppError)
    return fail(error.code, error.message, error.status, error.details);
  console.error('Galat tak terduga', error);
  return NextResponse.json(
    {
      error: {
        code: 'ERR-500',
        message: 'Terjadi kesalahan di server. Coba lagi beberapa saat lagi.',
      },
    },
    { status: 500 },
  );
}
