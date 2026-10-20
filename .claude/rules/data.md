---
paths:
  - 'packages/data-access/**'
  - 'db/**'
---

# Aturan data

- Kunci wilayah = kode wilayah resmi. Dilarang mencocokkan wilayah lewat nama bebas.
- Bedakan periode referensi, tanggal publikasi, tanggal akses. Simpan checksum berkas dan versi dataset.
- Impor idempoten dan transaksional; kegagalan tidak boleh merusak versi lama.
- Dataset hanya dipakai analisis bila `audit_status` DITERIMA/BERSYARAT. Lisensi `UNKNOWN` memblokir ekspor dan rilis publik.
- Kueri spasial berparameter (tanpa penyambungan string). Perubahan skema lewat migrasi baru dan perbarui kamus data.
