---
paths:
  - 'packages/domain/**'
---

# Aturan modul domain

- Fungsi murni dan deterministik. Dilarang: I/O, `Date.now()`, `new Date()` tanpa argumen, `Math.random`, import `react`/`next`/`zod`/`@geobiz/*`.
- Masukan dan keluaran bertipe eksplisit; jangan mutasi argumen. Urutkan hasil dengan kunci stabil (kode wilayah, id indikator).
- `null` tidak pernah menjadi 0. Pembagian wajib menjaga pembagi nol (tanpa `Infinity`/`NaN`).
- Setiap aturan BR-xx punya uji bernama `TC-DOM-xxx`. Tambahkan uji negatif (kondisi tidak layak -> tidak ada skor).
- Alasan ketidaklayakan memakai `ReasonCode`; teks pengguna ada di `apps/web/src/lib/reason-text.ts`, bukan di domain.
