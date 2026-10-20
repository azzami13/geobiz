import type { ErrorCode } from '@geobiz/contracts';

const STATUS: Record<ErrorCode, number> = {
  'ERR-001': 400,
  'ERR-101': 422,
  'ERR-102': 422,
  'ERR-103': 422,
  'ERR-404': 404,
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
