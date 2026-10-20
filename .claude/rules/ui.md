---
paths:
  - 'apps/web/src/components/**'
  - 'apps/web/src/app/**'
---

# Aturan UI

- Ikuti skill `geobiz-design` (token, tipografi, pola). Jangan menambah warna/font di luar token `globals.css`.
- Setiap nilai tampil lewat `ValueCell`: angka + satuan + periode + status berlabel teks. Jangan merender angka mentah.
- Skor/peringkat hanya dirender bila `status === 'SCORED'`. Tampilan lain menjelaskan alasan dari `REASON_TEXT`.
- Semua tampilan data punya keadaan loading, kosong, galat, dan data tidak memadai. Teks Indonesia, kalimat biasa.
- Aksesibilitas: fokus terlihat, ikon tidak membawa makna sendirian, peta selalu punya alternatif daftar.
- Data demo selalu berlabel. Dilarang memakai Inter/Roboto/Arial, gradien ungu, atau deretan kartu identik.
