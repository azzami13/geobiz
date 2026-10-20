# GeoBiz Radar

WebGIS, Business Intelligence, dan AI untuk membandingkan potensi wilayah. MVP: kafe/restoran di Jawa Barat.
Versi ini adalah **irisan vertikal pertama** (iterasi I-0 sampai I-2 pada Backlog): mesin domain yang teruji, API analisis,
UI pemilihan wilayah dan hasil perbandingan, dan ekspor CSV, seluruhnya dengan **data contoh (DEMO)**.

> Semua angka dan wilayah di versi ini fiktif. Hasilnya bukan analisis bisnis.
> Skor potensi sengaja **belum aktif**: rumus menunggu persetujuan (gerbang G-2, Lampiran B SRS) dan data nyata menunggu audit (G-1).

## Menjalankan

Prasyarat: Node.js 20+ dan npm.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # uji domain (Vitest)
npm run typecheck && npm run lint
npm run build && npm start
```

Basis data (opsional, belum dipakai aplikasi pada iterasi ini): `docker compose up -d db`.

## Isi

| Bagian                                                                                              | Status                                                 |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `packages/domain`: keterbandingan, kelayakan, indikator turunan, orkestrasi analisis, sidik masukan | Selesai dan teruji (26 kasus, memakai ID `TC-DOM-xxx`) |
| `packages/contracts`: skema Zod permintaan dan kode galat                                           | Selesai                                                |
| `packages/data-access`: antarmuka repositori + data demo di memori + peta demo                      | Selesai (adapter Postgres: BL-024)                     |
| `apps/web`: Beranda, Analisis baru (peta + daftar), Hasil, API `/api/v1`, ekspor CSV                | Selesai untuk data demo                                |
| `db/migrations/001_init.sql`: skema inti sesuai Data Dictionary                                     | Ditulis, **belum dijalankan** terhadap Postgres        |
| `.claude/`: aturan, skill, dan hook format otomatis                                                 | Siap pakai (lihat bawah)                               |

### API

| Metode | Path                               | Fungsi                                                    |
| ------ | ---------------------------------- | --------------------------------------------------------- |
| GET    | `/api/v1/regions`                  | Daftar wilayah                                            |
| POST   | `/api/v1/analyses`                 | Jalankan analisis `{ scenario, geoLevel, regionCodes[] }` |
| GET    | `/api/v1/analyses/{id}`            | Ambil hasil kanonis                                       |
| GET    | `/api/v1/analyses/{id}/export.csv` | Unduh CSV (dari hasil yang sama)                          |

Galat selalu `{ error: { code, message, details? } }` dengan kode `ERR-xxx` dan pesan Indonesia.

## Perilaku kunci yang sudah diuji

- Tidak ada skor atau peringkat bila tidak layak (periode berbeda, data hilang, kedaluwarsa, level campuran, sumber belum diaudit, metode belum aktif, data demo).
- `MISSING` tidak pernah menjadi nol; `ZERO` adalah nilai sah dan tampil berbeda; pembagi nol tidak menghasilkan `Infinity`/`NaN`.
- Hasil identik untuk masukan yang sama walau urutan masukan diacak (reproduksibilitas).
- CSV menetralkan injeksi rumus spreadsheet dan memakai UTF-8 BOM.

## Pengaturan agen kode (Claude Code)

- `CLAUDE.md` singkat (aturan emas + peta kode), `.claude/rules/` per area, skill proyek `geobiz-conventions` dan `geobiz-design`.
- Hook `PostToolUse` (`.claude/hooks/format.mjs`) menjalankan Prettier dan ESLint --fix pada berkas yang baru diedit.
- Pasang skill desain umum secara terpisah, dan **baca SKILL.md-nya sebelum memasang**: `npx skills add https://github.com/anthropics/skills --skill frontend-design`.
- Salin dokumen proyek (PRD, SRS, dst.) ke `docs/` sebagai Markdown.

## Belum dilakukan (jujur)

- Tampilan peta MapLibre dan UI **belum dilihat di browser**; yang diverifikasi: tipe, lint, build, uji domain, dan pemanggilan API/halaman lewat HTTP.
- Migrasi SQL belum dijalankan. Penyimpanan hasil analisis masih di memori proses (hilang saat server restart).
- Belum ada autentikasi, prospek, PDF, penjelasan AI, dan pipeline impor data nyata.
- Fitur `paths:` pada `.claude/rules` dan format hook mengikuti dokumentasi Claude Code yang berubah cepat; verifikasi di versi Anda.

## Langkah berikut (Backlog)

1. Audit DS-01, DS-04, dan geometri wilayah (BL-010..BL-019) untuk membuka gerbang G-1.
2. Adapter Postgres/PostGIS dan pipeline impor (BL-024, BL-030..BL-039).
3. Metode skor berversi setelah disetujui (BL-090..BL-096).
4. Ekspor PDF, penjelasan AI dengan validator, lalu autentikasi dan prospek.
