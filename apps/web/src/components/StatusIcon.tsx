import type { ValueStatus } from '@geobiz/domain';

/** Ikon status. Selalu dipasangkan dengan label teks (UX-A03), jadi ikon bersifat dekoratif. */
export function StatusIcon({ status }: { status: ValueStatus }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  switch (status) {
    case 'VALID':
      return (
        <svg {...common}>
          <path d="M3 8.5l3.2 3L13 4.5" />
        </svg>
      );
    case 'ZERO':
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="5.5" />
        </svg>
      );
    case 'MISSING':
      return (
        <svg {...common}>
          <path d="M5.5 6a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.8-1.1 1.6M8 12.2v.1" />
        </svg>
      );
    case 'NOT_APPLICABLE':
      return (
        <svg {...common}>
          <path d="M4 8h8" />
        </svg>
      );
    case 'STALE':
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="5.5" />
          <path d="M8 4.8V8l2.2 1.4" />
        </svg>
      );
    case 'INVALID':
      return (
        <svg {...common}>
          <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
        </svg>
      );
  }
}
