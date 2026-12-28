---
name: geobiz-design
description: Token dan pola desain UI GeoBiz Radar (dashboard analisis wilayah). Gunakan saat membuat atau mengubah halaman, komponen, peta, tabel, atau teks antarmuka agar konsisten dan tidak terkesan template AI.
---

# Desain GeoBiz Radar

Dipakai bersama skill `frontend-design` (instal terpisah). Skill itu memberi arah umum; berkas ini menetapkan keputusan khusus proyek.

## Subjek dan tugas

Pengguna: calon pengusaha/UMKM dengan literasi data menengah-rendah. Tugas utama: membandingkan wilayah dan memahami apakah datanya cukup adil untuk dinilai. Hal yang dibuat menonjol: **keadaan data** (tersedia, nol, hilang, kedaluwarsa, tidak valid), bukan dekorasi.

## Token (sumber kebenaran: `apps/web/src/app/globals.css`)

- Warna: embun `#edf1ec` (latar), daun `#fafbf8` (panel), tinta `#18222c` (teks), nila `#26356b` (judul/tautan), teh `#3a6b47` (aksi), kunyit `#e1a91a` (peringatan/DEMO), merah `#ae2d3f` (tidak valid).
- Tipografi: Bricolage Grotesque (judul dan angka), Atkinson Hyperlegible (isi; dipilih karena keterbacaan). Angka memakai `tabular-nums`. Baris teks maksimal 68 karakter.
- Radius berbeda menurut peran: sel 2px, panel 8px, tombol 6px. Jangan satu radius untuk semuanya.

## Pola wajib

- Angka selalu lewat `ValueCell` (nilai + satuan + periode + ikon + label status). Nol sah: biru bergaris. Hilang: arsir abu putus-putus. Kedaluwarsa: kunyit. Tidak valid: merah.
- Banner kelayakan (`EligibilityBanner`) menyatakan skor tersedia atau tidak beserta alasan dan langkah berikutnya.
- Sumber dan keterbatasan tampil dekat hasil, bukan hanya di catatan kaki.
- Yang menonjol hanya keadaan yang perlu diperhatikan: sel `VALID` di tabel polos, selain itu berwarna atau berarsir.
- Peta: lengkap hijau, sebagian arsir hijau, tanpa data arsir abu, dipilih hijau tua, disorot garis kunyit. Nama wilayah ditulis di peta. Legenda lewat `MapLegend`.
- Tata letak: `.workspace` (peta + panel pilihan) untuk memilih, `.split` (judul kiri, isi kanan) untuk bagian halaman. Kotak pemberitahuan memakai latar penuh, bukan garis tebal di sisi kiri.
- Peta dasar OSM (`lib/basemap.ts`) hanya untuk tampilan radius dan wajib beratribusi. Peta data contoh tetap tanpa tile karena koordinatnya fiktif; selalu ada daftar centang sebagai alternatif.
- Radius: utama hijau berisi, pembanding garis putus-putus nila. Setiap pengaturan di peta punya padanan di formulir.

## Dihindari

- Eyebrow huruf kapital di atas judul, penomoran dekoratif, satu kata beraksen di judul, panah `→` pada tombol, deretan kartu identik, gradien dekoratif, animasi masuk per bagian.
- Font Inter/Roboto/Arial; krem+terakota; hitam+hijau neon.

## Bahasa

Kalimat biasa, kata kerja aktif, nama menurut pemahaman pengguna ("data tidak tersedia", bukan "null"). Galat menjelaskan apa yang terjadi dan cara memperbaikinya, tanpa permintaan maaf berlebihan. Jangan menjanjikan hasil bisnis.

## Kualitas minimum

Responsif sampai layar sempit, fokus keyboard terlihat, `prefers-reduced-motion` dihormati, kontras memadai. Periksa dengan tangkapan layar bila ada browser.
