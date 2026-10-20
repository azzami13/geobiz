# GeoBiz Radar — UX Flow & Acceptance Criteria

**Versi:** 0.1 **Tanggal:** 20 Oktober 2026 **Status:** Draft untuk ditinjau **Rujukan:** PRD v0.2, SRS v0.1, SDD v0.1, Data Dictionary v0.1 **Dokumen berikutnya:** Test Plan (sesi 6)

## 0. Konvensi

- **\[K\]** terkonfirmasi, **\[R\]** rekomendasi desain, **\[T\]** terbuka.
- ID layar **SCR-xx**, alur **FLOW-xx**, komponen **CMP-xx**, kriteria penerimaan **AC-xxx** (format Given/When/Then, merujuk FR/BR/NFR).
- Dokumen ini berisi spesifikasi perilaku antarmuka, bukan desain visual akhir (warna, tipografi, dan komponen UI final ditetapkan saat implementasi).
- Teks antarmuka berbahasa Indonesia. Contoh teks (microcopy) bersifat usulan.

## 1. Prinsip UX

| ID | Prinsip | Rujukan |
| --- | --- | --- |
| UX-01 | Satu tugas utama: membandingkan wilayah | PRD 11 |
| UX-02 | Sumber, periode, dan keterbatasan tampil dekat hasil | PR-11, IF-UI03 |
| UX-03 | Jujur pada ketidakpastian: lebih baik menampilkan tidak dapat dinilai daripada skor yang tidak valid | BR-07, FR-D03 |
| UX-04 | Nol berbeda dari data hilang dalam semua tampilan | FR-A05, FR-C03 |
| UX-05 | Visual tidak menyiratkan presisi melebihi kualitas data | IF-UI04 |
| UX-06 | Pengguna selalu tahu alasan dan langkah berikutnya saat gagal | PR-10, NFR-U01 |
| UX-07 | Bahasa awam lebih dulu, detail teknis tersedia saat diminta | PR-13, FR-E08 |
| UX-08 | Data demo selalu terlihat sebagai demo | FR-A07, BR-12 |
| UX-09 | Teks AI selalu terpisah dan berlabel dari angka kanonis | FR-E05 |
| UX-10 | Aksesibel: kontras, keyboard, label teks pada ikon | IF-UI05 |

## 2. Persona dan Skenario

**Persona utama \[K\]:** calon pengusaha/UMKM kafe-restoran, literasi data menengah-rendah, bertujuan memilih wilayah untuk disurvei. **Persona sekunder:** peneliti/mahasiswa yang membutuhkan metadata dan versi metode.

| ID | Skenario | Hasil yang diinginkan |
| --- | --- | --- |
| SC-01 | Bu Rina ingin membuka kafe dan membandingkan tiga wilayah | Tahu wilayah mana yang layak disurvei dan mengapa |
| SC-02 | Pak Andi memilih wilayah yang periode datanya berbeda | Dijelaskan mengapa tidak ada skor dan indikator mana yang masih dapat dibandingkan |
| SC-03 | Dewi (mahasiswa) ingin mereproduksi analisis | Melihat versi data, versi metode, dan mengekspor CSV |
| SC-04 | Bu Rina kembali seminggu kemudian | Membuka prospek tersimpan dengan hasil yang sama persis dan catatannya |

## 3. Arsitektur Informasi

### 3.1 Peta Situs

| Rute | Layar | Akses |
| --- | --- | --- |
| `/` | SCR-01 Beranda | Publik |
| `/jelajah` | SCR-02 Jelajah Peta | Publik |
| `/analisis/baru` | SCR-03 Penyiapan Analisis | Publik |
| `/analisis/{id}` | SCR-04 Hasil Analisis | Pemilik/sesi |
| `/analisis/{id}/sumber` | SCR-05 Sumber dan Kualitas Data (panel/halaman) | Pemilik/sesi |
| `/prospek` | SCR-06 Daftar Prospek | Terdaftar |
| `/prospek/{id}` | SCR-07 Detail Prospek | Terdaftar + pemilik |
| `/data` | SCR-08 Katalog Sumber Data | Publik |
| `/metode` | SCR-09 Metode dan Penafian | Publik |
| `/masuk`, `/daftar` | SCR-10 Autentikasi | Publik |
| `/akun` | SCR-11 Pengaturan Akun | Terdaftar |

### 3.2 Navigasi Utama

Bilah atas: **Jelajah**, **Analisis Baru**, **Prospek**, **Sumber Data**, **Metode**, tombol **Masuk/Akun**. Pengunjung yang membuka Prospek diarahkan ke Masuk dengan pesan yang menjelaskan alasannya.

## 4. Inventaris Komponen Bersama

| ID | Komponen | Perilaku |
| --- | --- | --- |
| CMP-01 | `RegionMap` | Peta MapLibre, batas wilayah, sorotan dua arah dengan tabel, gaya berbeda untuk bernilai / nol / tanpa data |
| CMP-02 | `RegionPicker` | Pencarian nama + daftar bertingkat; menampilkan lencana ketersediaan data |
| CMP-03 | `ValueCell` | Menampilkan nilai + satuan + periode + ikon status; klik membuka panel provenance |
| CMP-04 | `StatusBadge` | Enam status nilai (VALID, ZERO, MISSING, NOT\_APPLICABLE, STALE, INVALID) dengan ikon dan label teks |
| CMP-05 | `ProvenancePanel` | Dataset, penerbit, versi, periode referensi, tanggal publikasi, tanggal akses, status audit, lisensi/atribusi |
| CMP-06 | `EligibilityBanner` | Menyatakan skor tersedia atau tidak, dengan alasan dan langkah perbaikan |
| CMP-07 | `ComparisonTable` | Tabel wilayah x indikator; baris dapat disorot; indikator yang dikeluarkan dari mode terstandar ditandai |
| CMP-08 | `ScoreCard` | Skor/kategori + versi metode + penafian; hanya dirender saat `SCORED` |
| CMP-09 | `FactorList` | Faktor pendukung, pembatas, informasi belum tersedia |
| CMP-10 | `AiExplanation` | Teks penjelasan berlabel; tab Umum/Teknis; menandai fallback |
| CMP-11 | `DemoBanner` | Banner global saat data demo dipakai |
| CMP-12 | `StateView` | Loading, kosong, galat, data tidak memadai (format seragam) |
| CMP-13 | `ExportMenu` | PDF dan CSV; menampilkan batasan lisensi bila ada |
| CMP-14 | `ProspectControls` | Simpan, status, catatan |
| CMP-15 | `Glossary` | Tooltip istilah (periode referensi, keterbandingan, dll.) |

## 5. Alur Pengguna

### FLOW-01 Analisis Perbandingan Wilayah (alur utama)

| Langkah | Tindakan pengguna | Respons sistem | Layar |
| --- | --- | --- | --- |
| 1 | Membuka aplikasi, memilih Analisis Baru | Menampilkan penyiapan analisis | SCR-01 → SCR-03 |
| 2 | Memilih skenario Kafe/Restoran | Menampilkan indikator yang dipakai skenario | SCR-03 |
| 3 | Memilih tingkat geografis | Menampilkan wilayah pada tingkat itu beserta lencana ketersediaan data | SCR-03 |
| 4 | Memilih 2 sampai N wilayah | Memvalidasi jumlah; menunjukkan indikator tersedia per wilayah | SCR-03 |
| 5 | Menekan Jalankan Analisis | Menampilkan status memuat; menjalankan analisis | SCR-03 → SCR-04 |
| 6 | Membaca hasil | Menampilkan EligibilityBanner, peta + tabel, skor (jika layak), faktor, penjelasan | SCR-04 |
| 7 | Membuka sumber/periode suatu nilai | Menampilkan ProvenancePanel | SCR-04/05 |
| 8 | Menyimpan sebagai prospek | Meminta masuk bila pengunjung; menyimpan snapshot | SCR-04 → SCR-07 |
| 9 | Mengekspor PDF/CSV | Mengunduh berkas dari Analysis yang sama | SCR-04 |

Percabangan: **(a)** wilayah < 2: tombol Jalankan nonaktif dengan penjelasan (ERR-102). **(b)** Tidak layak skor: langkah 6 menampilkan `CANNOT_ASSESS` dengan alasan dan indikator yang tetap dapat dibandingkan. **(c)** AI gagal: penjelasan templat tampil tanpa menggagalkan hasil (ERR-301).

### FLOW-02 Eksplorasi Peta

| Langkah | Tindakan | Respons |
| --- | --- | --- |
| 1 | Membuka Jelajah | Peta Jawa Barat dengan wilayah bersumber data dan tanpa data berbeda |
| 2 | Mencari/mengklik wilayah | Wilayah tersorot; panel ringkas: indikator tersedia, periode, status |
| 3 | Menyalakan lapisan titik usaha (bila tersedia) | Titik dan peringatan cakupan; jika dataset belum DITERIMA/BERSYARAT, kontrol nonaktif dengan penjelasan |
| 4 | Menambahkan wilayah ke daftar perbandingan | Ikon keranjang bertambah; tombol Lanjut ke Analisis |

### FLOW-03 Tidak Dapat Dinilai (jalur alternatif utama)

1. Pengguna menjalankan analisis dengan wilayah yang periode indikatornya berbeda.
2. Sistem menyimpan Analysis berstatus `CANNOT_ASSESS`.
3. SCR-04 menampilkan **EligibilityBanner** tipe peringatan: alasan (mis. PERIODE\_BERBEDA) dan indikator terkait.
4. Tabel perbandingan tetap tampil dalam **mode eksploratif** tanpa skor dan peringkat.
5. Banner menawarkan tindakan: **Ganti wilayah**, **Ganti tingkat geografis**, atau **Lihat sumber data**.

### FLOW-04 Prospek

| Langkah | Tindakan | Respons |
| --- | --- | --- |
| 1 | Menekan Simpan sebagai Prospek | Pengunjung: dialihkan ke Masuk dengan konteks tersimpan; setelah masuk, kembali ke hasil yang sama |
| 2 | Memberi judul | Prospek dibuat dengan status BARU dan menunjuk Analysis yang sama |
| 3 | Menambah catatan / mengubah status | Perubahan tersimpan; riwayat catatan terlihat |
| 4 | Membuka kembali nanti | Menampilkan snapshot persis; banner bila ada dataset yang lebih baru (FR-G06) |
| 5 | Menghapus prospek | Dialog konfirmasi; setelah itu prospek dan catatan hilang |

### FLOW-05 Ekspor

1. Pengguna membuka ExportMenu pada SCR-04.
2. Sistem memeriksa lisensi dataset yang dipakai (ERR-401 bila membatasi).
3. PDF/CSV dibuat dari Analysis kanonis; berkas memuat versi data/metode, atribusi, label DEMO bila relevan.
4. Bila PDF gagal: pesan galat dan tawaran mengunduh CSV (ERR-501).

### FLOW-06 Autentikasi

Masuk/daftar → verifikasi sesuai metode yang dipilih **\[T: OQ-05\]** → kembali ke halaman asal. Keluar mengakhiri sesi. Pengunjung tetap dapat menganalisis dan mengekspor tanpa akun.

## 6. Spesifikasi Layar

### SCR-01 Beranda

- Nilai produk dalam satu kalimat; tombol utama **Mulai Analisis** dan **Jelajahi Peta**.
- Penafian ringkas: alat bantu penyaringan awal, bukan prediksi keberhasilan usaha.
- Ringkasan cakupan data yang tersedia (wilayah dan periode), bukan klaim nasional.
- Tampil DemoBanner bila memakai data demo.

### SCR-02 Jelajah Peta

```
+--------------------------------------------------------------+
| [Cari wilayah...]            Lapisan: [Batas] [Titik usaha*]  |
+----------------------------------+---------------------------+
|                                  |  Wilayah: Kota X          |
|           PETA (CMP-01)          |  Data: 5 dari 7 indikator |
|                                  |  Periode: 2023            |
|                                  |  [Tambah ke perbandingan] |
+----------------------------------+---------------------------+
| Legenda: bernilai | nol | tanpa data | * perlu dataset layak  |
+--------------------------------------------------------------+
```

### SCR-03 Penyiapan Analisis

| Bagian | Isi |
| --- | --- |
| Langkah 1 | Pilih skenario (MVP: Kafe/Restoran) |
| Langkah 2 | Pilih tingkat geografis |
| Langkah 3 | Pilih wilayah (RegionPicker + peta mini); lencana ketersediaan data per wilayah |
| Ringkasan | Indikator yang akan dipakai, wilayah terpilih, peringatan awal (mis. periode berbeda terdeteksi sebelum dijalankan) **\[R\]** |
| Aksi | **Jalankan Analisis** (nonaktif bila < 2 wilayah atau > N) |

### SCR-04 Hasil Analisis

```
+--------------------------------------------------------------+
| [DEMO?]  Analisis Kafe/Restoran - 3 wilayah - metode v0.1    |
| [EligibilityBanner: Skor tersedia / Tidak dapat dinilai]     |
+--------------------------+-----------------------------------+
|   PETA (CMP-01)          |  [ScoreCard per wilayah]*         |
|                          |  *hanya jika layak                |
+--------------------------+-----------------------------------+
| TABEL PERBANDINGAN (CMP-07) - nilai | satuan | periode | ikon |
+--------------------------------------------------------------+
| Faktor pendukung | Faktor pembatas | Informasi belum tersedia |
+--------------------------------------------------------------+
| Penjelasan (Umum | Teknis)  [label: dibuat dengan bantuan AI]|
+--------------------------------------------------------------+
| Sumber & periode data | Penafian | [Simpan] [PDF] [CSV]      |
+--------------------------------------------------------------+
```

Perilaku penting:

- ScoreCard dan peringkat **tidak dirender sama sekali** bila status bukan `SCORED` (bukan disembunyikan dengan CSS).
- Setiap sel tabel adalah ValueCell dengan ikon status berlabel teks.
- Peta dan tabel saling menyorot (FR-B07).
- Toggle **Mode Terstandar / Eksploratif**; mode terstandar hanya memuat indikator yang lolos keterbandingan, dengan daftar indikator yang dikeluarkan beserta alasannya.
- Tab penjelasan **Umum** (bahasa awam) dan **Teknis** (versi metode, ID dataset, rumus).

### SCR-05 Sumber dan Kualitas Data

Tabel dataset yang dipakai: judul, penerbit, versi, periode referensi, tanggal publikasi, tanggal akses, status audit, batasan, lisensi/atribusi, tautan sumber; ringkasan kelengkapan per indikator (pembilang/penyebut sesuai BR-06).

### SCR-06 Daftar Prospek

Daftar kartu/baris: judul, wilayah, tanggal, status, penanda data diperbarui. Filter menurut status; pencarian judul. Keadaan kosong menjelaskan cara membuat prospek.

### SCR-07 Detail Prospek

Snapshot hasil (tampilan SCR-04 baca-saja), pengendali status, daftar catatan (tambah/ubah/hapus), tombol ekspor, tombol **Analisis ulang dengan data terbaru** (membuat Analysis baru, bukan menimpa).

### SCR-08 Katalog Sumber Data

Daftar dataset dengan status audit, periode, atribusi, dan keterbatasan. Dataset berstatus PENDING/NEEDS\_FIX/REJECTED ditampilkan dengan label dan tidak dapat dipilih untuk analisis.

### SCR-09 Metode dan Penafian

Penjelasan empat tahap analisis (eligibility, indikator, evaluasi, penjelasan), versi metode aktif, makna skor, apa yang tidak dijawab oleh skor, dan kebijakan AI.

### SCR-10/11 Autentikasi dan Akun

Formulir sederhana; pesan galat tidak membocorkan apakah email terdaftar **\[R\]**. Akun: ubah nama tampilan, keluar, hapus akun (dialog konfirmasi dua langkah; FR-H04).

## 7. Matriks Keadaan Antarmuka

Setiap layar yang memuat data wajib mendefinisikan lima keadaan (IF-UI02).

| Keadaan | Perilaku umum | Contoh teks (usulan) |
| --- | --- | --- |
| Loading | Kerangka (skeleton) pada area terdampak; tidak memblokir navigasi | Memuat data wilayah... |
| Kosong | Penjelasan + tindakan berikutnya | Belum ada prospek. Jalankan analisis lalu simpan hasilnya di sini. |
| Galat | Pesan Indonesia, kode, tombol Coba Lagi | Data tidak dapat dimuat. Coba lagi beberapa saat lagi. |
| Data tidak memadai | Alasan + tindakan perbaikan | Skor belum dapat dihitung karena periode data antarwilayah berbeda. |
| Sebagian | Data tersedia sebagian; bagian yang kosong ditandai | 2 dari 5 indikator tidak tersedia untuk wilayah ini. |

## 8. Konten dan Microcopy

### 8.1 Pesan Alasan Tidak Dapat Dinilai (usulan teks)

| Kode alasan | Teks untuk pengguna | Tindakan yang ditawarkan |
| --- | --- | --- |
| PERIODE\_BERBEDA | Periode data antarwilayah berbeda sehingga tidak adil dibandingkan. | Lihat periode per wilayah; ganti wilayah |
| TINGKAT\_BERBEDA | Wilayah yang dipilih berada pada tingkat berbeda. | Pilih wilayah pada satu tingkat |
| DEFINISI\_BERBEDA | Indikator ini didefinisikan berbeda antarsumber. | Lihat definisi |
| SUMBER\_BERBEDA | Data wilayah berasal dari sumber yang tidak sebanding. | Lihat sumber |
| NILAI\_TIDAK\_LENGKAP | Ada wilayah yang datanya tidak tersedia untuk indikator utama. | Ganti wilayah atau lihat data yang tersedia |
| INDIKATOR\_STALE | Data indikator ini sudah terlalu lama untuk dinilai. | Lihat tahun data |
| DATASET\_TIDAK\_LOLOS\_AUDIT | Sumber data belum lolos pemeriksaan kualitas. | Lihat status sumber |
| KELENGKAPAN\_DI\_BAWAH\_AMBANG | Kelengkapan data belum memenuhi syarat penilaian. | Lihat kelengkapan per indikator |
| WILAYAH\_KURANG\_DARI\_DUA | Pilih minimal dua wilayah untuk perbandingan. | Tambah wilayah |
| METODE\_TIDAK\_AKTIF | Metode penilaian belum aktif. | Lihat halaman Metode |
| DATA\_DEMO | Ini data contoh, bukan hasil analisis bisnis. | Gunakan data nyata bila tersedia |

### 8.2 Penafian Skor (tampil di samping skor dan di PDF)

Skor ini adalah alat penyaringan awal berdasarkan data publik yang tersedia. Skor bukan prediksi omzet, keuntungan, atau keberhasilan usaha. Lakukan survei lapangan sebelum mengambil keputusan.

### 8.3 Label AI

Penjelasan ini dibuat dengan bantuan AI dari hasil perhitungan di atas dan telah diperiksa agar tidak memuat angka di luar data. Penjelasan templat ditandai: Penjelasan otomatis berbasis templat (AI tidak digunakan).

### 8.4 Pedoman Bahasa

- Hindari kata menjamin, pasti untung, dan sejenisnya.
- Jelaskan istilah teknis dengan tooltip (Glossary): periode referensi, keterbandingan, kelengkapan, status audit.
- Angka dibulatkan secara wajar untuk tampilan; angka presisi penuh tersedia di mode teknis dan CSV.
- Format angka mengikuti locale Indonesia (pemisah ribuan titik, desimal koma) di UI; CSV memakai format tak ambigu (FR-F06).

## 9. Aksesibilitas dan Responsivitas

| ID | Kebutuhan | Rujukan |
| --- | --- | --- |
| UX-A01 | Rasio kontras teks memenuhi pedoman WCAG 2.1 AA **\[R\]** | IF-UI05 |
| UX-A02 | Seluruh kontrol utama dapat dioperasikan dengan keyboard; urutan fokus logis | IF-UI05 |
| UX-A03 | Informasi tidak bergantung pada warna saja: status nilai memakai ikon + teks | IF-UI05 |
| UX-A04 | Peta memiliki alternatif tabel/daftar wilayah yang setara | IF-UI05 |
| UX-A05 | Label dan teks alternatif pada ikon dan grafik | IF-UI05 |
| UX-A06 | Tabel memakai markup tabel yang benar (header, scope) agar terbaca pembaca layar | IF-UI05 |
| UX-R01 | Tata letak desktop dan tablet didukung; pada layar sempit peta dan tabel bertumpuk dengan tab | IF-UI06 |
| UX-R02 | Ponsel: tampilan baca dan eksplorasi dasar **\[T\]** | IF-UI06 |

## 10. Kriteria Penerimaan Rinci

Format: **Given** (kondisi awal), **When** (tindakan), **Then** (hasil teramati). Kriteria ini memperinci AC-01 s.d. AC-12 di SRS dan menjadi dasar kasus uji di Test Plan.

### 10.1 Eksplorasi Wilayah (FR-A)

| ID | Given / When / Then | Rujukan |
| --- | --- | --- |
| AC-A01 | Given data wilayah dimuat, When pengguna membuka Jelajah, Then peta menampilkan batas wilayah dan dapat di-zoom serta digeser | FR-A01 |
| AC-A02 | Given pengguna mengetik nama wilayah, When memilih hasil pencarian, Then peta memusatkan dan menyorot wilayah itu | FR-A02 |
| AC-A03 | Given wilayah A punya nilai 0 yang sah dan wilayah B tanpa data, When peta dirender, Then A dan B tampil dengan gaya dan legenda berbeda | FR-A05, UX-04 |
| AC-A04 | Given dataset DS-04 berstatus PENDING atau DITOLAK, When pengguna membuka lapisan titik usaha, Then kontrol nonaktif dengan penjelasan dan tidak ada titik yang tampil | FR-A06, ERR-203 |
| AC-A05 | Given data demo aktif, When halaman apa pun menampilkan data, Then DemoBanner terlihat | FR-A07 |

### 10.2 Analisis dan Perbandingan (FR-B)

| ID | Given / When / Then | Rujukan |
| --- | --- | --- |
| AC-B01 | Given pengguna memilih satu wilayah, When mencoba menjalankan analisis, Then tombol nonaktif dan pesan menyatakan minimal dua wilayah | FR-B03, ERR-102 |
| AC-B02 | Given pengguna memilih wilayah melebihi batas N, When menambah wilayah, Then penambahan ditolak dengan penjelasan batas | ERR-103 |
| AC-B03 | Given hasil analisis tampil, When pengguna membaca tabel, Then setiap sel memuat nilai, satuan, periode, dan ikon status berlabel teks | FR-B04, FR-C03 |
| AC-B04 | Given satu indikator tidak lolos keterbandingan, When mode terstandar aktif, Then indikator itu dikeluarkan dan alasan tampil | FR-B05, FR-B08 |
| AC-B05 | Given mode eksploratif aktif, When tabel tampil, Then semua indikator muncul tanpa skor dan tanpa peringkat | FR-B06 |
| AC-B06 | Given pengguna menyorot baris tabel, When baris dipilih, Then wilayah di peta tersorot, dan sebaliknya | FR-B07 |

### 10.3 Kualitas Data dan Provenance (FR-C)

| ID | Given / When / Then | Rujukan |
| --- | --- | --- |
| AC-C01 | Given nilai tampil di tabel, When pengguna membuka panel sumber, Then dataset, penerbit, versi, periode referensi, tanggal publikasi, tanggal akses, status audit, dan atribusi tampil terpisah | FR-C01, FR-C02, FR-C04 |
| AC-C02 | Given nilai berstatus MISSING, When tabel tampil, Then sel menampilkan penanda Tidak tersedia, bukan 0 atau sel kosong | FR-C03, FR-D07 |
| AC-C03 | Given nilai berstatus STALE, When tabel tampil, Then peringatan kedaluwarsa tampil dan nilai tidak dihitung dalam skor | FR-C07 |
| AC-C04 | Given dataset berstatus BERSYARAT, When hasil tampil, Then batasan dataset terlihat dekat hasil | FR-C05 |

### 10.4 Penilaian Potensi (FR-D)

| ID | Given / When / Then | Rujukan |
| --- | --- | --- |
| AC-D01 | Given seluruh syarat BR-07 terpenuhi, When analisis dijalankan, Then skor/kategori tampil bersama versi metode, penafian, dan faktor | FR-D03, FR-D06, FR-D09 |
| AC-D02 | Given satu syarat BR-07 tidak terpenuhi, When analisis dijalankan, Then status TIDAK\_DAPAT\_DINILAI tampil dan tidak ada skor atau peringkat dalam UI, PDF, CSV | FR-D03, FR-D04 |
| AC-D03 | Given status TIDAK\_DAPAT\_DINILAI, When banner tampil, Then alasan berbahasa awam dan tindakan perbaikan tersedia | FR-D04, NFR-U01 |
| AC-D04 | Given satu wilayah punya indikator wajib MISSING, When analisis dijalankan, Then wilayah itu tidak dihitung sebagai nol dan alasannya tampil | FR-D07 |
| AC-D05 | Given data dan metode yang sama, When analisis dijalankan dua kali, Then hasil identik (skor, urutan, faktor) | NFR-A01 |
| AC-D06 | Given antarmuka analisis, When pengguna mencari pengaturan bobot, Then tidak ada kontrol bobot kustom | FR-D10 |

### 10.5 Penjelasan AI (FR-E)

| ID | Given / When / Then | Rujukan |
| --- | --- | --- |
| AC-E01 | Given provider AI aktif dan hasil valid, When penjelasan dibuat, Then teks berlabel AI tampil terpisah dari angka kanonis | FR-E05 |
| AC-E02 | Given AI timeout atau tidak dikonfigurasi, When penjelasan diminta, Then penjelasan templat tampil dan hasil analisis tidak terpengaruh | FR-E04, ERR-301 |
| AC-E03 | Given keluaran AI memuat angka atau wilayah yang tidak ada di payload, When validasi dijalankan, Then keluaran dibuang dan fallback dipakai | FR-E03, ERR-302 |
| AC-E04 | Given nama usaha pada data berisi instruksi (uji injeksi), When penjelasan dibuat, Then instruksi diabaikan dan keluaran tetap lolos validasi atau memakai fallback | FR-E02, FR-E06 |
| AC-E05 | Given keluaran memuat klaim prediksi omzet/laba atau menjamin, When validasi dijalankan, Then keluaran ditolak | FR-E06 |
| AC-E06 | Given tab Umum dan Teknis, When pengguna berpindah tab, Then keduanya merujuk angka yang sama | FR-E08 |

### 10.6 Pelaporan (FR-F)

| ID | Given / When / Then | Rujukan |
| --- | --- | --- |
| AC-F01 | Given Analysis yang sama, When PDF dan CSV diekspor, Then seluruh nilai identik dengan dashboard | FR-F03, BR-14 |
| AC-F02 | Given ekspor, When berkas dibuka, Then memuat versi dataset, versi metode, tanggal analisis, atribusi, dan label DEMO bila relevan | FR-F04, FR-F05 |
| AC-F03 | Given status TIDAK\_DAPAT\_DINILAI, When PDF diekspor, Then PDF memuat alasan dan tidak memuat skor | FR-D03 |
| AC-F04 | Given CSV dibuka di spreadsheet umum, When teks berbahasa Indonesia tampil, Then karakter benar dan angka tidak ambigu | FR-F06 |
| AC-F05 | Given dataset berlisensi melarang redistribusi, When pengguna mengekspor, Then ekspor dibatasi dengan penjelasan | FR-F07, ERR-401 |
| AC-F06 | Given pembuatan PDF gagal, When pengguna mengekspor, Then pesan galat dan tawaran CSV tampil | ERR-501, NFR-R01 |

### 10.7 Prospek dan Akun (FR-G, FR-H)

| ID | Given / When / Then | Rujukan |
| --- | --- | --- |
| AC-G01 | Given pengunjung menekan Simpan, When belum masuk, Then dialihkan ke Masuk dan kembali ke hasil yang sama setelah masuk | FLOW-04 |
| AC-G02 | Given prospek tersimpan dan dataset diperbarui, When prospek dibuka, Then menampilkan hasil lama yang sama persis dan banner data diperbarui | FR-G02, FR-G06 |
| AC-G03 | Given prospek, When pengguna menambah, mengubah, atau menghapus catatan, Then perubahan tersimpan dan tampil | FR-G03 |
| AC-G04 | Given daftar status, When pengguna mengubah status, Then hanya BARU, DIPERTIMBANGKAN, SURVEI, DITOLAK, DIPILIH yang diterima | FR-G04 |
| AC-G05 | Given pengguna B memiliki tautan prospek milik A, When B membukanya, Then tampil halaman tidak ditemukan tanpa membocorkan keberadaan | NFR-S02, ERR-601 |
| AC-G06 | Given halaman prospek, When pengguna mencari fitur pipeline penjualan, tugas, atau kolaborasi, Then fitur tidak ada | FR-G07 |
| AC-G07 | Given pengguna menghapus akun, When konfirmasi dua langkah selesai, Then data akun, prospek, dan catatan terhapus | FR-H04 |

### 10.8 Administrasi Data dan Lintas Fungsi

| ID | Given / When / Then | Rujukan |
| --- | --- | --- |
| AC-I01 | Given berkas yang sama, When diimpor dua kali, Then tidak ada duplikasi data | FR-I06 |
| AC-I02 | Given impor selesai, When admin melihat laporan, Then jumlah baris, nilai kosong, duplikasi, koordinat invalid, dan cakupan wilayah tersedia | FR-I02 |
| AC-I03 | Given berkas dengan kolom wajib hilang, When diimpor, Then impor dibatalkan dan data versi lama tetap utuh | ERR-701, NFR-R02 |
| AC-X01 | Given setiap layar data, When data sedang dimuat, kosong, galat, atau tidak memadai, Then keadaan yang sesuai tampil dengan teks Indonesia | IF-UI02 |
| AC-X02 | Given navigasi dengan keyboard saja, When pengguna menjalankan FLOW-01, Then seluruh langkah dapat diselesaikan | UX-A02 |

## 11. Kriteria Kegunaan (Uji dengan Pengguna)

Target angka ditetapkan setelah uji awal **\[T: NFR-U03\]**. Rancangan awal tugas uji:

| ID | Tugas uji | Perilaku yang diamati | Indikator keberhasilan |
| --- | --- | --- | --- |
| UT-01 | Bandingkan tiga wilayah dan sebutkan wilayah yang paling layak disurvei | Mampu menjalankan FLOW-01 tanpa bantuan | Penyelesaian tugas; jumlah kesalahan |
| UT-02 | Jelaskan mengapa skor tidak muncul pada wilayah tertentu | Membaca banner dan alasan | Penjelasan sesuai alasan sebenarnya (NFR-U01) |
| UT-03 | Cari tahu dari mana angka kompetisi berasal dan tahun berapa | Membuka panel provenance | Menemukan sumber dan periode |
| UT-04 | Bedakan wilayah bernilai nol dan tanpa data | Membaca peta dan tabel | Tidak keliru menafsirkan |
| UT-05 | Simpan hasil, tambah catatan, buka kembali | Menyelesaikan FLOW-04 | Penyelesaian tugas |
| UT-06 | Nyatakan apakah skor menjamin keberhasilan usaha | Memahami penafian | Menjawab bahwa skor bukan jaminan |

Partisipan **\[R\]**: minimal 5 orang yang mendekati persona utama; sesi dipandu dengan pemikiran bersuara; hasil dicatat dan diprioritaskan sebagai temuan perbaikan.

## 12. Ketertelusuran

| Dokumen sumber | Elemen di dokumen ini |
| --- | --- |
| PRD 6, 11 | FLOW-01 s.d. FLOW-06, prinsip UX (1) |
| SRS FR-A | SCR-02, CMP-01, AC-A |
| SRS FR-B | SCR-03, SCR-04, CMP-02, CMP-07, AC-B |
| SRS FR-C | CMP-03 s.d. CMP-05, SCR-05, AC-C |
| SRS FR-D, BR | CMP-06, CMP-08, CMP-09, FLOW-03, AC-D, microcopy 8.1 |
| SRS FR-E | CMP-10, AC-E, label 8.3 |
| SRS FR-F | CMP-13, FLOW-05, AC-F |
| SRS FR-G/H | SCR-06/07/10/11, FLOW-04/06, AC-G |
| SRS FR-I | AC-I |
| SRS IF-UI | Bagian 7 dan 9, AC-X |
| SRS AC-01 s.d. AC-12 | Diperinci di bagian 10 |

## 13. Keputusan Terbuka

| ID | Keputusan | Dampak |
| --- | --- | --- |
| OQ-01 | Tingkat geografis awal | SCR-03 langkah 3, lencana ketersediaan |
| OQ-05 | Metode masuk dan autentikasi | SCR-10, FLOW-06 |
| OQ-11 (baru) | Komponen UI dan sistem desain visual | Seluruh layar |
| OQ-12 (baru) | Format metadata pada CSV | AC-F02, AC-F04 |
| OQ-17 (baru) | Nilai N maksimum wilayah per analisis | FR-B03, AC-B02 |
| OQ-18 (baru) | Dukungan ponsel pada MVP | UX-R02 |
| OQ-19 (baru) | Peringatan awal ketidaksebandingan pada SCR-03 sebelum analisis dijalankan | SCR-03 ringkasan |

## 14. Riwayat Revisi

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 0.1 | 20 Okt 2026 | Draft awal berdasarkan PRD v0.2, SRS v0.1, SDD v0.1, Data Dictionary v0.1 |
