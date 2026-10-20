import js from '@eslint/js';
import tseslint from 'typescript-eslint';

// Aturan batas modul (SDD 14): domain murni, tanpa dependensi framework/infrastruktur.
const domainForbidden = [
  'next',
  'next/*',
  'react',
  'react-dom',
  'maplibre-gl',
  'pg',
  'zod',
  '@geobiz/*',
  'node:*',
  'fs',
  'path',
  'crypto',
];

export default tseslint.config(
  { ignores: ['**/node_modules/**', '**/.next/**', '**/dist/**', '**/next-env.d.ts'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
    },
  },
  {
    // Skrip Node (hook agen kode): izinkan global Node.
    files: ['**/*.mjs'],
    languageOptions: { globals: { process: 'readonly', console: 'readonly' } },
    rules: { 'no-console': 'off' },
  },
  {
    files: ['packages/domain/src/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: domainForbidden }],
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'Domain tidak boleh melakukan I/O.' },
        { name: 'process', message: 'Domain tidak boleh membaca lingkungan.' },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Domain harus deterministik (NFR-A01).' },
        { object: 'Date', property: 'now', message: 'Waktu diberikan sebagai parameter.' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "NewExpression[callee.name='Date'][arguments.length=0]",
          message: 'Waktu diberikan sebagai parameter, bukan dibaca di domain.',
        },
      ],
    },
  },
);
