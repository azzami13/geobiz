# GeoBiz Radar

WebGIS + BI + AI untuk membandingkan potensi wilayah (MVP: kafe/restoran, Jawa Barat). Bahasa UI dan dokumen: Indonesia.
Dokumen acuan (PRD, SRS, SDD, Data Dictionary, UX, Test Plan, Backlog) ada di `docs/`; baca hanya yang relevan.

## Aturan emas (jangan dilanggar)

- Tidak ada skor atau peringkat bila `eligibility.eligible` false. Skor tidak dirender sama sekali, bukan disembunyikan.
- `MISSING` bukan nol. Jangan pernah mengubah `null` menjadi 0. `ZERO` adalah nilai sah.
- Data `DEMO` tidak pernah menghasilkan skor (BR-12) dan selalu berlabel.
- AI tidak menghitung skor atau mengarang angka. AI hanya menjelaskan payload bukti, dan keluarannya divalidasi.
- `packages/domain` murni: tanpa I/O, tanpa waktu/acak, tanpa import framework. Waktu dan versi masuk sebagai parameter.
- Analysis immutable. Dashboard, CSV, PDF diturunkan dari satu hasil kanonis.

## Peta kode

- `packages/domain` mesin analisis | `packages/contracts` skema Zod | `packages/data-access` repositori (demo di memori)
- `apps/web` Next.js (UI + route handler `/api/v1`) | `db/migrations` skema Postgres | `docs/` dokumen

## Perintah

`npm run dev` | `npm test` | `npm run typecheck` | `npm run lint` | `npm run format`

## Kerja

- Ikuti `.claude/rules/*` sesuai area. UI: skill `geobiz-design`. Konvensi kode: skill `geobiz-conventions`.
- Tulis uji bersama kode (uji negatif untuk kelayakan). Perubahan metode skor menaikkan versi metode.
- Hemat konteks: `/clear` antar tugas, jangan membaca seluruh `docs/` sekaligus.
