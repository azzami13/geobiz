import type { ErrorCode } from '@geobiz/contracts';

const STATUS: Record<ErrorCode, number> = {
  'ERR-001': 400,
  'ERR-101': 422,
  'ERR-102': 422,
  'ERR-103': 422,
  'ERR-201': 422,
  'ERR-202': 422,
  'ERR-203': 422,
  'ERR-204': 422,
  'ERR-301': 503,
  'ERR-302': 422,
  'ERR-401': 403,
  'ERR-404': 404,
  'ERR-501': 500,
  'ERR-601': 404,
  'ERR-701': 422,
};

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.code = code;
    this.status = STATUS[code];
    this.details = details;
  }
}
