---
name: geobiz-conventions
description: Konvensi kode GeoBiz Radar (TypeScript monorepo). Gunakan saat menulis atau meninjau kode, menambah modul, endpoint, uji, atau migrasi di proyek ini.
---

# Konvensi kode GeoBiz Radar

## Struktur dan batas modul

- `domain` tidak bergantung pada paket lain. `contracts` hanya bergantung pada `zod`. `data-access` bergantung pada `domain`. `apps/web` boleh memakai semuanya.
- Logika bisnis di `domain` atau `apps/web/src/lib` (use case), bukan di komponen atau route handler. Route handler tipis: validasi (Zod) -> use case -> respons.

## Gaya

- TypeScript strict. Hindari `any`; gunakan `unknown` lalu persempit. Impor tipe dengan `import type`.
- Nama berkas `kebab-case` untuk modul, `PascalCase` untuk komponen React. Identifier kode bahasa Inggris; teks pengguna bahasa Indonesia.
- Fungsi kecil dan bernama menurut tujuan. Komentar menjelaskan alasan (rujuk BR/FR/ADR), bukan mengulang kode.
- Tanpa `console.log` (boleh `warn`/`error`). Format otomatis lewat Prettier; jangan debat gaya.

## API

- Path `/api/v1/...`. Galat selalu `{ error: { code, message, details? } }` dengan `ERR-xxx` dan pesan Indonesia tanpa detail internal.
- Tambah kode galat baru di `packages/contracts` dan petakan status HTTP-nya di `apps/web/src/lib/errors.ts`.

## Uji

- Vitest. Nama kasus memuat ID uji (`TC-DOM-011 ...`). Domain diuji tanpa mock.
- Setiap cacat yang ditemukan menambah uji regresi. Hasil kanonis diuji dengan data tetap (golden) dan sidik masukan.

## Sebelum selesai

`npm run typecheck && npm run lint && npm test`. Perbarui kamus data/dokumen bila skema atau aturan berubah.
