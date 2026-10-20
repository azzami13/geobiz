# GeoBiz Radar

WebGIS, Business Intelligence, dan AI untuk membandingkan potensi wilayah. MVP: kafe/restoran di Jawa Barat.
Versi ini adalah **prototipe UI lengkap** (irisan vertikal I-0 sampai I-4, ditambah kerangka EP-09, EP-10, EP-11, dan EP-12):
seluruh layar SCR-01 sampai SCR-11 ada dan dapat dijalankan, dengan **data contoh (DEMO)**.

> Semua angka dan wilayah di versi ini fiktif. Hasilnya bukan analisis bisnis.
> Skor potensi sengaja **belum aktif**: rumus menunggu persetujuan (gerbang G-2, Lampiran B SRS) dan data nyata menunggu audit (G-1).
> Karena itu jalur UI untuk skor dan peringkat sudah ada dan sudah diuji, tetapi belum pernah menampilkan skor pada data demo.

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
| `packages/domain`: keterbandingan, kelayakan, indikator turunan, orkestrasi analisis, sidik masukan, metode skor berversi, faktor | Selesai dan teruji (37 kasus, ID `TC-DOM-xxx`) |
| `packages/contracts`: skema Zod permintaan, kode galat, prospek, penjelasan, payload bukti        | Selesai                                                |
| `packages/data-access`: antarmuka repositori + data demo di memori + peta demo                      | Selesai (adapter Postgres: BL-024)                     |
| `apps/web`: 11 layar (Beranda, Jelajah, Analisis baru, Hasil, Sumber, Prospek, Katalog, Metode, Masuk, Daftar, Akun) + API `/api/v1` + ekspor CSV/PDF | Selesai untuk data demo |
| `db/migrations/001_init.sql`: skema inti sesuai Data Dictionary                                     | Ditulis, **belum dijalankan** terhadap Postgres        |
| `.claude/`: aturan, skill, dan hook format otomatis                                                 | Siap pakai (lihat bawah)                               |

### API

| Metode | Path                               | Fungsi                                                    |
| ------ | ---------------------------------- | --------------------------------------------------------- |
| GET    | `/api/v1/regions`                  | Daftar wilayah                                            |
| POST   | `/api/v1/analyses`                 | Jalankan analisis `{ scenario, geoLevel, regionCodes[] }` |
| GET    | `/api/v1/analyses/{id}`            | Ambil hasil kanonis                                       |
| GET    | `/api/v1/analyses/{id}/export.csv` | Unduh CSV (dari hasil yang sama)                          |
| GET    | `/api/v1/analyses/{id}/export.pdf` | Unduh PDF (dari hasil yang sama)                          |
| POST   | `/api/v1/analyses/{id}/explanation` | Buat penjelasan (AI opsional, fallback templat)         |
| GET    | `/api/v1/regions` · `/api/v1/scenarios` · `/api/v1/datasets` · `/api/v1/availability` | Data referensi untuk UI |
| GET/POST | `/api/v1/auth` | Masuk, daftar, keluar, sesi berjalan                |
| GET/POST | `/api/v1/prospects` | Daftar dan simpan prospek (wajib masuk)               |
| GET/PATCH/DELETE | `/api/v1/prospects/{id}` · `/notes` | Ubah status, judul, dan catatan prospek |

Galat selalu `{ error: { code, message, details? } }` dengan kode `ERR-xxx` dan pesan Indonesia.

## Peta layar

| Rute            | Layar                             | Status                                    |
| --------------- | --------------------------------- | ----------------------------------------- |
| `/`             | SCR-01 Beranda                    | Selesai                                   |
| `/jelajah`      | SCR-02 Jelajah Peta               | Selesai (peta, pencarian, lencana, keranjang) |
| `/analisis/baru`| SCR-03 Penyiapan Analisis         | Selesai (skenario, tingkat, wilayah, peringatan awal) |
| `/analisis/{id}`| SCR-04 Hasil Analisis             | Selesai (banner, peta+tabel dua arah, faktor, penjelasan, ekspor) |
| `/analisis/{id}/sumber` | SCR-05 Sumber dan Kualitas Data | Selesai |
| `/prospek`      | SCR-06 Daftar Prospek             | Selesai                                    |
| `/prospek/{id}` | SCR-07 Detail Prospek             | Selesai (snapshot, status, catatan, hapus) |
| `/data`         | SCR-08 Katalog Sumber Data        | Selesai                                    |
| `/metode`       | SCR-09 Metode dan Penafian        | Selesai                                    |
| `/masuk`, `/daftar`, `/akun` | SCR-10/11 Autentikasi    | Selesai (prototipe, penyimpanan di memori) |

## Batasan prototipe ini (jujur)

- **Autentikasi** memakai email dan kata sandi dengan sesi cookie HttpOnly, dan data pengguna
  disimpan di memori proses. Akun hilang saat server dimulai ulang. Auth.js + Postgres menyusul (BL-120).
- **Prospek** disimpan di memori proses, bukan di Postgres (BL-028, BL-122).
- **Metode skor berstatus DRAFT**, jadi skor dan peringkat belum pernah tampil pada data demo.
  Komponen `ScoreCard` sudah ada dan teruji, dan dirender hanya saat status analisis `SCORED`.
- **Penjelasan AI** memakai `TemplateProvider` secara bawaan. Provider LLM dapat diaktifkan lewat
  `AI_PROVIDER`, dan keluarannya divalidasi sebelum dipakai (FR-E03/FR-E06).
- **Peta** memakai geometri demo berupa kisi kotak di sekitar (0,0), bukan batas wilayah nyata.
  Basemap vektor dan geometri sebenarnya menyusul setelah lisensi sumber diperiksa (BL-013, BL-068).
- **Lapisan titik usaha** nonaktif karena dataset-nya belum lolos audit (FR-A06, AC-A04).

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
