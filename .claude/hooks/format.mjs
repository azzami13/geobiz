// Hook PostToolUse: format otomatis berkas yang baru diubah dengan Prettier, lalu ESLint --fix untuk TS/TSX.
// Dijalankan oleh Claude Code sehingga pasti berjalan (tidak bergantung pada instruksi di CLAUDE.md).
// Membaca JSON hook dari stdin; tanpa dependensi tambahan.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;

let filePath;
try {
  const input = JSON.parse(raw);
  filePath = input?.tool_input?.file_path;
} catch {
  process.exit(0);
}

if (!filePath || !existsSync(filePath)) process.exit(0);
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const rel = path.relative(root, filePath);
if (rel.startsWith('..') || rel.includes('node_modules') || rel.includes('.next')) process.exit(0);

const run = (args) => spawnSync('npx', ['--no-install', ...args], { cwd: root, encoding: 'utf8' });

if (/\.(ts|tsx|js|jsx|mjs|cjs|json|css|md)$/.test(rel)) run(['prettier', '--write', rel]);

if (/\.(ts|tsx)$/.test(rel)) {
  const lint = run(['eslint', '--fix', rel]);
  if (lint.status !== 0) {
    // Exit 2: Claude Code mengembalikan pesan ini ke agen agar langsung diperbaiki.
    console.error(`ESLint menemukan masalah pada ${rel}:\n${lint.stdout}${lint.stderr}`);
    process.exit(2);
  }
}
