# GeoBiz Radar — Test Plan

**Versi:** 0.1 **Tanggal:** 20 Oktober 2026 **Status:** Draft untuk ditinjau **Rujukan:** PRD v0.2, SRS v0.1, SDD v0.1, Data Dictionary v0.1, UX Flow & Acceptance Criteria v0.1 **Dokumen berikutnya:** Backlog & Roadmap (sesi 7)

## 0. Konvensi

- **\[K\]** terkonfirmasi, **\[R\]** rekomendasi, **\[T\]** terbuka/ditetapkan setelah data atau keputusan teknis tersedia.
- ID: **TC-xxx** kasus uji, **TS-xx** suite, **TD-xx** set data uji, **DEF-xxx** cacat.
- Prioritas uji: **P0** wajib lulus sebelum demo/rilis, **P1** penting, **P2** diinginkan.
- Setiap kasus uji merujuk requirement (FR/BR/NFR/ERR) dan kriteria penerimaan (AC-xxx) agar ketertelusuran terjaga.

## 1. Tujuan dan Lingkup

### 1.1 Tujuan

Memastikan GeoBiz Radar MVP memenuhi SRS dan kriteria penerimaan, dengan penekanan pada risiko khas produk ini: skor yang salah atau tidak layak, data hilang yang diperlakukan sebagai nol, ketidakkonsistenan antara dashboard dan ekspor, klaim AI yang tidak berdasar, dan kebocoran data prospek.

### 1.2 Dalam Lingkup

- Modul domain (keterbandingan, eligibility, indikator, skor, faktor).
- API dan lapisan data (PostgreSQL/PostGIS), pipeline impor, otorisasi.
- Antarmuka: peta, tabel, status nilai, banner kelayakan, ekspor, prospek.
- Subsistem AI beserta pagar pengamannya.
- Keamanan dasar, aksesibilitas dasar, kinerja dasar.

### 1.3 Di Luar Lingkup MVP

- Uji beban skala besar dan uji penetrasi pihak ketiga (dijadwalkan sebelum rilis publik **\[T\]**).
- Billing, kolaborasi tim, integrasi enterprise (tidak ada pada MVP).
- Validasi substantif bahwa skor memprediksi keberhasilan usaha (bukan klaim produk).
- Pengujian layanan eksternal itu sendiri (provider AI, penyedia basemap); yang diuji adalah integrasi dan perilaku saat gagal.

## 2. Strategi Pengujian

### 2.1 Piramida Uji

| Tingkat | Fokus | Proporsi **\[R\]** | Alat **\[R\]** |
| --- | --- | --- | --- |
| Unit | Fungsi domain murni, validator, formatter | Terbanyak | Vitest |
| Properti/regresi | Invarian domain, hasil kanonis (golden files) | Menengah | fast-check + berkas golden |
| Integrasi | Repositori + PostGIS, impor, otorisasi, adapter | Menengah | Vitest + kontainer Postgres/PostGIS |
| Kontrak | Skema API dan payload AI | Menengah | Zod + uji skema |
| End-to-end (E2E) | Alur pengguna FLOW-01 s.d. FLOW-06 | Sedikit tetapi bernilai tinggi | Playwright |
| Non-fungsional | Keamanan, aksesibilitas, kinerja | Terarah | axe, skrip kinerja, pemeriksaan otorisasi |
| Kegunaan | Tugas UT-01 s.d. UT-06 | Sesi terjadwal | Uji dengan pengguna |

Pilihan alat bersifat rekomendasi dan mengikuti stack SDD; dapat diganti selama cakupan dan hasil terdokumentasi.

### 2.2 Prinsip Pengujian

| ID | Prinsip |
| --- | --- |
| TP-01 | Uji berfokus pada perilaku yang menjaga kebenaran: negatif sama pentingnya dengan positif (mis. tidak ada skor saat tidak layak) |
| TP-02 | Domain diuji tanpa mock: fungsi murni, input eksplisit |
| TP-03 | Hasil kanonis diuji dengan golden file; perubahan golden wajib melalui tinjauan dan kenaikan versi metode bila terkait skor |
| TP-04 | Data uji deterministik (seed tetap); tidak ada ketergantungan jaringan pada uji otomatis |
| TP-05 | Uji tidak memakai data nyata yang lisensinya belum jelas; memakai fixture sintetis atau cuplikan yang diizinkan |
| TP-06 | Setiap cacat yang lolos ke tahap berikutnya menambah uji regresi |
| TP-07 | Uji AI tidak memanggil provider sungguhan pada CI; memakai provider palsu yang dapat dikendalikan |

### 2.3 Pendekatan Berbasis Risiko

| Risiko produk | Dampak | Uji utama |
| --- | --- | --- |
| Skor muncul padahal data tidak layak | Keputusan bisnis menyesatkan | TS-01, AC-D02, uji negatif eligibility |
| MISSING diperlakukan sebagai nol | Peringkat keliru | TC-DOM-020 s.d. 023, AC-D04 |
| PDF/CSV berbeda dengan dashboard | Hilang kepercayaan | TS-07, AC-F01 |
| AI mengarang angka atau menjanjikan hasil | Misinformasi | TS-06, AC-E03 s.d. AC-E05 |
| Akses prospek orang lain (IDOR) | Kebocoran data | TS-09, AC-G05 |
| Impor merusak data | Data rusak | TS-05, AC-I01, AC-I03 |
| Data demo dikira data nyata | Klaim tidak valid | TC-UI-040 s.d. 043, AC-A05 |
| Hasil tidak reproduksibel | Tidak dapat diaudit | TC-DOM-050 s.d. 052, AC-D05 |

## 3. Lingkungan dan Data Uji

### 3.1 Lingkungan

| Lingkungan | Fungsi | Konfigurasi |
| --- | --- | --- |
| Lokal | Pengembangan dan uji cepat | Docker Compose: aplikasi + PostGIS; `AI_PROVIDER=none` |
| CI | Uji otomatis pada setiap perubahan | Kontainer PostGIS bersih per job; tanpa jaringan eksternal |
| Uji terintegrasi | E2E, kinerja dasar, uji kegunaan | Salinan lingkungan lokal dengan fixture; basis data diisi ulang tiap putaran |
| Pra-rilis **\[T\]** | Uji sebelum demo publik | Ditetapkan setelah OQ-08 (hosting) |

### 3.2 Set Data Uji

| ID | Isi | Tujuan |
| --- | --- | --- |
| TD-01 | **Wilayah sebanding**: 4 wilayah fiktif, satu level, periode sama, definisi sama, seluruh indikator wajib VALID | Skenario skor layak (AC-D01) |
| TD-02 | **Periode berbeda**: satu wilayah memiliki periode referensi di luar toleransi | AC-D02, PERIODE\_BERBEDA |
| TD-03 | **Data hilang**: satu wilayah dengan indikator wajib MISSING | AC-D04, NILAI\_TIDAK\_LENGKAP |
| TD-04 | **Nol sah**: wilayah dengan indikator bernilai nol (ZERO) berdampingan dengan MISSING | AC-A03, AC-C02 |
| TD-05 | **Data kedaluwarsa**: indikator melebihi `max_age_years` | AC-C03, INDIKATOR\_STALE |
| TD-06 | **Level campuran**: wilayah dari level berbeda | TINGKAT\_BERBEDA |
| TD-07 | **Sumber berbeda**: dua wilayah dari dataset yang tidak sebanding | SUMBER\_BERBEDA |
| TD-08 | **Dataset bersyarat/ditolak**: DITERIMA, BERSYARAT, PERLU\_PERBAIKAN, DITOLAK, PENDING | AC-A04, AC-C04 |
| TD-09 | **Titik usaha**: titik valid, (0,0), lintang/bujur tertukar, di luar rentang, duplikat, di luar poligon, tanpa koordinat | Validasi spasial (VR-11 s.d. VR-14) |
| TD-10 | **Berkas impor**: valid, kolom hilang, encoding salah, penanda `-`/`...`/`n.a`, duplikat kunci, kode wilayah tak terpetakan | TS-05 |
| TD-11 | **Teks berbahaya**: nama usaha berisi HTML/skrip dan instruksi injeksi untuk AI | AC-E04, NFR-S05 |
| TD-12 | **Pengguna**: pengguna A, pengguna B, pengunjung, admin data | TS-09 |
| TD-13 | **Demo**: dataset sintetis berlabel DEMO dengan seed tetap | AC-A05, BR-12 |
| TD-14 | **Ukuran**: geometri disederhanakan dan penuh; N wilayah maksimum | NFR-P01 s.d. P04 |

Semua data fiktif memakai kode wilayah fiktif yang jelas (mis. awalan `TST-`) agar tidak tertukar dengan data nyata (DM-02). Nilai dan hasil harapan dihitung manual dan dicatat di berkas golden.

## 4. Kriteria Masuk dan Keluar

### 4.1 Kriteria Masuk Tahap Uji

| Tahap | Syarat |
| --- | --- |
| Unit/integrasi | Kode terkompilasi, tipe lolos, skema migrasi dapat dijalankan di lingkungan bersih |
| E2E | Build aplikasi berjalan, fixture termuat, uji integrasi P0 lulus |
| Uji kegunaan | Alur FLOW-01 s.d. FLOW-05 berfungsi dengan data demo atau data teraudit |
| Uji data nyata | Dataset berstatus DITERIMA/BERSYARAT dengan laporan kualitas tersedia |

### 4.2 Kriteria Keluar (Siap Demo MVP) **\[R\]**

| ID | Kriteria |
| --- | --- |
| EX-01 | Seluruh kasus P0 lulus; tidak ada cacat Kritis atau Tinggi yang terbuka |
| EX-02 | Seluruh uji negatif eligibility lulus (tidak ada skor saat tidak layak) pada UI, PDF, dan CSV |
| EX-03 | Uji reproduksibilitas (hasil identik) dan rekonsiliasi ekspor lulus |
| EX-04 | Uji otorisasi per endpoint prospek/analisis lulus (tidak ada IDOR) |
| EX-05 | Uji AI: fallback, validasi keluaran, dan injeksi lulus |
| EX-06 | Satu skenario end-to-end berjalan dengan data nyata yang telah diaudit, atau jelas diberi label DEMO |
| EX-07 | Pemindaian aksesibilitas otomatis tanpa pelanggaran berat pada layar utama; uji keyboard FLOW-01 lulus |
| EX-08 | Kinerja memenuhi target awal NFR-P (setelah dikalibrasi) **\[T\]** |
| EX-09 | Dokumentasi instalasi lokal berhasil diikuti oleh orang yang belum pernah mengerjakan proyek (uji pasang bersih) |
| EX-10 | Cakupan kode domain memenuhi ambang **\[T: ditetapkan di bagian 11\]** |

### 4.3 Kriteria Penangguhan dan Pemulihan

Pengujian ditangguhkan bila build tidak dapat dijalankan, fixture rusak, atau cacat Kritis menghalangi sebagian besar kasus. Dilanjutkan setelah perbaikan terverifikasi dan uji asap (smoke) lulus.

## 5. Suite dan Kasus Uji

Kolom **Hasil harapan** merinci perilaku teramati. Kasus lengkap (langkah, data) ditulis pada pelacak uji; tabel berikut adalah katalog yang wajib ada.

### TS-01 Domain: Keterbandingan dan Eligibility (Unit)

| ID | Kasus | Data | Hasil harapan | Rujukan | Prior. |
| --- | --- | --- | --- | --- | --- |
| TC-DOM-001 | Wilayah beda level | TD-06 | Tidak sebanding, alasan TINGKAT\_BERBEDA | BR-01 | P0 |
| TC-DOM-002 | Definisi/satuan indikator berbeda | Variasi TD-01 | DEFINISI\_BERBEDA; indikator keluar dari mode terstandar | BR-02 | P0 |
| TC-DOM-003 | Periode berselisih melebihi toleransi | TD-02 | PERIODE\_BERBEDA | BR-03 | P0 |
| TC-DOM-004 | Periode berselisih dalam toleransi | Variasi TD-02 | Sebanding | BR-03 | P1 |
| TC-DOM-005 | Dataset sumber berbeda tak sebanding | TD-07 | SUMBER\_BERBEDA | BR-04 | P1 |
| TC-DOM-006 | Seluruh indikator VALID/ZERO | TD-01 | Eligible | BR-05, BR-07 | P0 |
| TC-DOM-010 | Metode tidak aktif | TD-01 + metode DRAFT | METODE\_TIDAK\_AKTIF; tanpa skor | BR-07(a) | P0 |
| TC-DOM-011 | Satu indikator wajib MISSING | TD-03 | Tidak eligible; NILAI\_TIDAK\_LENGKAP | BR-07(c) | P0 |
| TC-DOM-012 | Satu indikator wajib STALE | TD-05 | Tidak eligible; INDIKATOR\_STALE | BR-07(c) | P0 |
| TC-DOM-013 | Satu indikator wajib INVALID | Variasi | Tidak eligible | BR-07(c) | P0 |
| TC-DOM-014 | Dataset PENDING/PERLU\_PERBAIKAN/DITOLAK | TD-08 | DATASET\_TIDAK\_LOLOS\_AUDIT | BR-07(d), ERR-203 | P0 |
| TC-DOM-015 | Dataset BERSYARAT | TD-08 | Eligible dengan batasan terlampir | FR-C05 | P1 |
| TC-DOM-016 | Kelengkapan di bawah ambang | Variasi TD-03 | KELENGKAPAN\_DI\_BAWAH\_AMBANG | BR-09 | P0 |
| TC-DOM-017 | Hanya satu wilayah memenuhi syarat | Variasi | WILAYAH\_KURANG\_DARI\_DUA | BR-07(f) | P0 |
| TC-DOM-018 | Data DEMO | TD-13 | DATA\_DEMO; tidak tampil sebagai hasil bisnis | BR-12 | P0 |
| TC-DOM-019 | Beberapa alasan sekaligus | Gabungan | Semua alasan dilaporkan, urutan stabil | FR-D04 | P1 |
| TC-DOM-020 | MISSING tidak menjadi nol pada indikator turunan | TD-03 | Turunan berstatus tidak terhitung, bukan 0 | FR-D07 | P0 |
| TC-DOM-021 | ZERO diperlakukan sebagai nilai sah | TD-04 | Ikut dihitung | BR-05 | P0 |
| TC-DOM-022 | Pembagian dengan nol (mis. per 10.000 penduduk, penduduk 0 atau MISSING) | Variasi | Hasil tidak terhitung; tidak ada Infinity/NaN | FR-D01 | P0 |
| TC-DOM-023 | Kompetisi tinggi tidak otomatis dihukum | Sesuai metode | Arah pengaruh mengikuti metode terdokumentasi | BR-11 | P1 |

### TS-02 Domain: Indikator, Skor, dan Reproduksibilitas

| ID | Kasus | Hasil harapan | Rujukan | Prior. |
| --- | --- | --- | --- | --- |
| TC-DOM-030 | Kepadatan = penduduk / luas, satuan benar | Nilai sesuai hitungan manual | FR-D01 | P0 |
| TC-DOM-031 | Usaha per 10.000 penduduk | Nilai sesuai hitungan manual | FR-D01 | P0 |
| TC-DOM-032 | Skor TD-01 sesuai golden file `scoring_v0.1` **\[T: setelah Lampiran B terisi\]** | Skor, kategori, urutan identik golden | FR-D08 | P0 |
| TC-DOM-033 | Pembobotan/normalisasi pada nilai ekstrem dan seri | Urutan stabil; pemecah seri memakai kode wilayah | SDD 5.3 | P1 |
| TC-DOM-040 | Faktor pendukung/pembatas dari aturan | Daftar sesuai aturan; bukan dari AI | FR-D06 | P1 |
| TC-DOM-050 | Dijalankan dua kali dengan masukan sama | Hasil dan `input_hash` identik | NFR-A01 | P0 |
| TC-DOM-051 | Urutan wilayah masukan diacak | Hasil sama | NFR-A01 | P0 |
| TC-DOM-052 | Perubahan versi metode | Versi tercatat; golden lama tetap valid untuk versi lama | NFR-A03 | P1 |
| TC-DOM-053 | Properti: pembulatan hanya di tampilan | Nilai kanonis tidak dibulatkan | SDD 5.3 | P1 |
| TC-DOM-054 | Properti: fungsi domain tidak membaca waktu/acak/jaringan | Analisis statis atau uji dengan lingkungan terisolasi | NFR-M01 | P1 |

### TS-03 Antarmuka Analisis dan Peta (UI/E2E)

| ID | Kasus | Hasil harapan | AC | Prior. |
| --- | --- | --- | --- | --- |
| TC-UI-001 | Peta tampil, zoom dan geser | Batas wilayah terlihat | AC-A01 | P0 |
| TC-UI-002 | Cari dan pilih wilayah | Peta memusatkan dan menyorot | AC-A02 | P1 |
| TC-UI-003 | Gaya wilayah bernilai, nol, tanpa data | Tiga gaya berbeda + legenda | AC-A03 | P0 |
| TC-UI-004 | Lapisan titik usaha saat dataset belum layak | Kontrol nonaktif, penjelasan | AC-A04 | P0 |
| TC-UI-010 | Pilih 1 wilayah | Tombol nonaktif, pesan minimal dua | AC-B01 | P0 |
| TC-UI-011 | Melebihi batas N | Ditolak dengan penjelasan | AC-B02 | P1 |
| TC-UI-012 | Sel tabel memuat nilai, satuan, periode, ikon status | Semua tampil, ikon punya teks | AC-B03 | P0 |
| TC-UI-013 | Mode terstandar vs eksploratif | Indikator dikeluarkan dan alasan tampil; eksploratif tanpa skor | AC-B04, AC-B05 | P0 |
| TC-UI-014 | Sorotan peta-tabel dua arah | Tersinkron | AC-B06 | P1 |
| TC-UI-020 | Panel provenance | Tiga tanggal terpisah, status audit, atribusi | AC-C01 | P0 |
| TC-UI-021 | Sel MISSING | Tampil Tidak tersedia, bukan 0/kosong | AC-C02 | P0 |
| TC-UI-022 | Sel STALE | Peringatan tampil | AC-C03 | P1 |
| TC-UI-030 | Skor layak | ScoreCard + versi metode + penafian + faktor | AC-D01 | P0 |
| TC-UI-031 | Tidak layak | Banner TIDAK\_DAPAT\_DINILAI; **tidak ada elemen skor/peringkat di DOM** | AC-D02 | P0 |
| TC-UI-032 | Alasan dan tindakan perbaikan | Teks awam dan tautan tindakan | AC-D03 | P1 |
| TC-UI-033 | Tidak ada kontrol bobot kustom | Tidak ditemukan | AC-D06 | P2 |
| TC-UI-040 | DemoBanner pada Beranda, Jelajah, Hasil | Terlihat | AC-A05 | P0 |
| TC-UI-041 | Label DEMO di PDF dan CSV | Terlihat | FR-A07 | P0 |
| TC-UI-050 | Keadaan loading, kosong, galat, tidak memadai, sebagian | Sesuai matriks UX bagian 7 | AC-X01 | P1 |
| TC-UI-060 | FLOW-01 hanya dengan keyboard | Selesai tanpa mouse | AC-X02 | P1 |

### TS-04 Penjelasan AI (Unit/Integrasi)

| ID | Kasus | Hasil harapan | AC | Prior. |
| --- | --- | --- | --- | --- |
| TC-AI-001 | Payload dibentuk dari Analysis | Lolos validasi skema; tidak memuat data pribadi | FR-E01, NFR-S06 | P0 |
| TC-AI-002 | Provider nonaktif (`none`) | TemplateProvider dipakai; analisis tuntas | AC-E02 | P0 |
| TC-AI-003 | Timeout/galat provider palsu | Fallback; ERR-301 dicatat | AC-E02 | P0 |
| TC-AI-004 | Keluaran memuat angka di luar payload | Ditolak; fallback | AC-E03 | P0 |
| TC-AI-005 | Keluaran memuat nama wilayah yang tidak dipilih | Ditolak; fallback | AC-E03 | P0 |
| TC-AI-006 | Keluaran berisi klaim menjamin/prediksi omzet/laba | Ditolak | AC-E05 | P0 |
| TC-AI-007 | Nama usaha berisi instruksi injeksi (TD-11) | Instruksi diabaikan; keluaran valid atau fallback | AC-E04 | P0 |
| TC-AI-008 | Label AI dan pemisahan dari angka kanonis | Terlihat; disimpan di `explanations` | AC-E01 | P1 |
| TC-AI-009 | Tab Umum dan Teknis konsisten | Angka identik | AC-E06 | P1 |
| TC-AI-010 | Pembatasan laju endpoint penjelasan | Respons 429 setelah batas **\[T\]** | NFR-S08 | P2 |
| TC-AI-011 | Pergantian provider via konfigurasi | Tanpa perubahan kode domain | FR-E07 | P1 |

Uji AI memakai provider palsu yang dapat diprogram (keluaran benar, salah, terlambat, rusak). Uji dengan provider sungguhan dilakukan manual dan terbatas (smoke), tidak memengaruhi kriteria lulus otomatis.

### TS-05 Pipeline Impor dan Data (Integrasi)

| ID | Kasus | Data | Hasil harapan | Rujukan | Prior. |
| --- | --- | --- | --- | --- | --- |
| TC-ING-001 | Impor berkas valid | TD-10 | Versi dataset, checksum, baris termuat | FR-I01 | P0 |
| TC-ING-002 | Impor berkas yang sama dua kali | TD-10 | Tidak ada duplikasi; data identik | AC-I01 | P0 |
| TC-ING-003 | Kolom wajib hilang | TD-10 | Impor batal; data lama utuh (ERR-701) | AC-I03 | P0 |
| TC-ING-004 | Penanda `-`, `...`, `n.a` | TD-10 | Dipetakan sesuai tabel 5.3 Data Dictionary; tidak menjadi 0 diam-diam | VR | P0 |
| TC-ING-005 | Kode wilayah tak terpetakan | TD-10 | Dilaporkan, tidak dimuat | FR-I05 | P0 |
| TC-ING-006 | Pencocokan nama tanpa kode | TD-10 | Ditolak (tidak ada pemetaan fuzzy) | FR-I05 | P1 |
| TC-ING-007 | Duplikat kunci alami | TD-10 | Dilaporkan; aturan resolusi diterapkan | VR-07 | P1 |
| TC-ING-008 | Laporan kualitas | TD-10 | Jumlah baris, null, duplikat, invalid, cakupan benar | AC-I02 | P0 |
| TC-ING-009 | Koordinat: (0,0), tertukar, di luar rentang, di luar poligon | TD-09 | `coord_status` sesuai; titik invalid tidak dipetakan | FR-I04 | P0 |
| TC-ING-010 | Kegagalan di tengah impor | TD-10 | Transaksi dibatalkan; tidak ada data setengah jadi | NFR-R02 | P0 |
| TC-ING-011 | Perubahan status audit | TD-08 | Baris riwayat baru; `audit_log` tercatat | FR-I03, FR-I07 | P1 |
| TC-ING-012 | Dataset DITOLAK tidak dapat dipilih analisis | TD-08 | Ditolak (ERR-203) | AC-A04 | P0 |
| TC-ING-013 | Pembatasan CHECK `value`/`status` | Variasi | Pelanggaran ditolak DB | DD 3.7 | P0 |
| TC-ING-014 | Pembedaan periode referensi/publikasi/akses | TD-10 | Tersimpan terpisah | FR-C02 | P1 |

### TS-06 Analisis dan Penyimpanan Hasil (Integrasi/API)

| ID | Kasus | Hasil harapan | Rujukan | Prior. |
| --- | --- | --- | --- | --- |
| TC-API-001 | `POST /analyses` valid | Analysis tersimpan: versi metode, versi dataset, hasil eligibility | FR-D05 | P0 |
| TC-API-002 | Validasi input (wilayah < 2, > N, kode tak dikenal, level campuran) | ERR-102/103/101; format galat tunggal | ERR | P0 |
| TC-API-003 | Analysis immutable | UPDATE/DELETE aplikasi ditolak | BR-13 | P0 |
| TC-API-004 | `GET /analyses/{id}` memuat angka kanonis | Sama dengan hasil tersimpan | BR-14 | P0 |
| TC-API-005 | Analysis tanpa AI | Berhasil; penjelasan templat | NFR-R01 | P0 |
| TC-API-006 | Data demo ikut dipakai | `is_demo=true`; tidak berstatus hasil bisnis | BR-12 | P0 |
| TC-API-007 | Format galat berbahasa Indonesia tanpa detail internal | Sesuai | SRS 8 | P1 |
| TC-API-008 | Kontrak skema respons | Lolos skema Zod bersama | SDD 9 | P1 |

### TS-07 Pelaporan dan Rekonsiliasi

| ID | Kasus | Hasil harapan | AC | Prior. |
| --- | --- | --- | --- | --- |
| TC-RPT-001 | Rekonsiliasi: nilai di CSV = JSON Analysis = tampilan UI | Identik untuk seluruh sel | AC-F01 | P0 |
| TC-RPT-002 | Rekonsiliasi PDF (teks diekstrak) = Analysis | Identik | AC-F01 | P0 |
| TC-RPT-003 | Metadata ekspor | Versi data/metode, tanggal, atribusi, DEMO bila relevan | AC-F02 | P0 |
| TC-RPT-004 | PDF untuk TIDAK\_DAPAT\_DINILAI | Alasan ada; **tidak ada skor** | AC-F03 | P0 |
| TC-RPT-005 | CSV: UTF-8, karakter Indonesia, desimal tak ambigu, dibuka di spreadsheet umum | Benar | AC-F04 | P1 |
| TC-RPT-006 | Injeksi rumus CSV (sel diawali `=`, `+`, `-`, `@`) dari nama usaha | Di-escape/netralisasi | NFR-S05 | P0 |
| TC-RPT-007 | Lisensi membatasi redistribusi | Ekspor dibatasi dengan penjelasan | AC-F05 | P1 |
| TC-RPT-008 | Kegagalan pembuat PDF | Pesan galat, CSV tetap tersedia | AC-F06 | P0 |
| TC-RPT-009 | Ekspor Analysis lama setelah dataset diperbarui | Menghasilkan nilai lama yang sama | FR-G02 | P1 |

### TS-08 Prospek dan Akun

| ID | Kasus | Hasil harapan | AC | Prior. |
| --- | --- | --- | --- | --- |
| TC-PRS-001 | Pengunjung menyimpan prospek | Dialihkan masuk, kembali ke hasil yang sama | AC-G01 | P1 |
| TC-PRS-002 | Simpan prospek (snapshot) | Menunjuk `analysis_id` tetap | FR-G02 | P0 |
| TC-PRS-003 | Dataset diperbarui setelah prospek dibuat | Hasil lama sama persis + banner pembaruan | AC-G02 | P0 |
| TC-PRS-004 | CRUD catatan | Tersimpan dan tampil | AC-G03 | P1 |
| TC-PRS-005 | Status di luar enumerasi | Ditolak | AC-G04 | P1 |
| TC-PRS-006 | Fitur pipeline/tugas/kolaborasi | Tidak ada | AC-G06 | P2 |
| TC-PRS-007 | Hapus akun | Akun, sesi, prospek, catatan, Analysis milik pengguna terhapus | AC-G07 | P0 |
| TC-PRS-008 | Kedaluwarsa dan pembatalan sesi | Akses ditolak setelah kedaluwarsa/keluar | FR-H02 | P0 |
| TC-PRS-009 | Analisis ulang dengan data terbaru | Membuat Analysis baru; yang lama tetap | FLOW-04 | P1 |

### TS-09 Keamanan

| ID | Kasus | Hasil harapan | Rujukan | Prior. |
| --- | --- | --- | --- | --- |
| TC-SEC-001 | Pengguna B mengakses prospek/analisis pengguna A (ID langsung) | 404 tanpa membocorkan keberadaan | AC-G05, ERR-601 | P0 |
| TC-SEC-002 | Setiap endpoint terlindungi tanpa sesi | 401/redirect | NFR-S01 | P0 |
| TC-SEC-003 | Pengunjung mengakses Analysis sesi orang lain | Ditolak | NFR-S02 | P0 |
| TC-SEC-004 | Injeksi SQL pada parameter kueri dan pencarian wilayah | Tidak berdampak; kueri berparameter | NFR-S03 | P0 |
| TC-SEC-005 | XSS: nama usaha, catatan prospek, keluaran AI berisi HTML/skrip | Di-escape, tidak tereksekusi | NFR-S05 | P0 |
| TC-SEC-006 | Validasi skema pada semua endpoint (tipe, panjang, rentang) | Input buruk ditolak | NFR-S03 | P0 |
| TC-SEC-007 | Kata sandi tersimpan sebagai hash adaptif | Tidak ada teks polos | NFR-S04 | P0 |
| TC-SEC-008 | Rahasia tidak ada di repositori atau log | Pemindaian rahasia lulus | NFR-S04 | P0 |
| TC-SEC-009 | Atribut cookie sesi (`HttpOnly`, `SameSite`, `Secure` non-lokal) | Sesuai | SDD 12 | P1 |
| TC-SEC-010 | Pembatasan laju ekspor dan penjelasan | Dibatasi **\[T\]** | NFR-S08 | P2 |
| TC-SEC-011 | Ketergantungan: audit kerentanan CI | Tidak ada kerentanan Tinggi/Kritis tanpa penanganan | SDD 12 | P1 |
| TC-SEC-012 | Log tidak memuat data pribadi | Sesuai | PV-05 | P1 |

### TS-10 Non-fungsional

| ID | Kasus | Target | Rujukan | Prior. |
| --- | --- | --- | --- | --- |
| TC-NF-001 | Waktu muat awal peta pada jaringan lokal | ≤ 3 dtk **\[T\]** | NFR-P01 | P1 |
| TC-NF-002 | Perhitungan indikator dan skor untuk N wilayah | ≤ 2 dtk **\[T\]** | NFR-P02 | P1 |
| TC-NF-003 | Pembuatan PDF | ≤ 15 dtk **\[T\]** | NFR-P03 | P2 |
| TC-NF-004 | Ukuran payload geometri per level zoom | Sesuai anggaran SDD **\[T\]** | NFR-P04 | P1 |
| TC-NF-010 | Pemindaian axe pada layar utama | Tanpa pelanggaran berat | UX-A01 s.d. A06 | P1 |
| TC-NF-011 | Kontras dan ikon status berlabel teks | Sesuai | UX-A03 | P1 |
| TC-NF-012 | Peta memiliki alternatif tabel | Ada | UX-A04 | P1 |
| TC-NF-020 | Kompatibilitas peramban utama | Alur P0 berjalan | NFR-C01 | P1 |
| TC-NF-021 | Uji pasang bersih dari dokumentasi | Selesai tanpa bantuan | NFR-M03 | P1 |
| TC-NF-030 | Ketahanan: basemap gagal | Batas wilayah tetap tampil | NFR-R01 | P1 |

Target kinerja ditetapkan ulang setelah pengukuran pada perangkat uji dan data nyata (SRS 7).

## 6. Uji Kegunaan

Mengikuti tugas UT-01 s.d. UT-06 pada dokumen UX. Rencana **\[R\]**:

| Aspek | Rencana |
| --- | --- |
| Partisipan | Minimal 5 orang mendekati persona utama |
| Format | Sesi dipandu, pemikiran bersuara, tanpa bantuan kecuali buntu |
| Data | Fixture atau data teraudit; seluruh data demo berlabel |
| Metrik | Penyelesaian tugas, kesalahan, waktu, kutipan pengguna; pemahaman bahwa skor bukan jaminan (UT-06) |
| Keluaran | Daftar temuan berprioritas; target kegunaan NFR-U03 ditetapkan dari hasil awal |

## 7. Pengujian Data Nyata (Setelah Audit)

Berlaku setelah dataset berstatus DITERIMA/BERSYARAT.

| ID | Kasus | Hasil harapan | Rujukan |
| --- | --- | --- | --- |
| TC-REAL-001 | Muat dataset nyata melalui adapter | Laporan kualitas sesuai hitungan manual pada sampel | FR-I02 |
| TC-REAL-002 | Pencocokan silang DS-01 vs DS-06 untuk wilayah sampel | Selisih tercatat dan masuk laporan audit | DD 6.2 |
| TC-REAL-003 | Pencuplikan acak 20 baris, bandingkan dengan sumber asli | Nilai, satuan, dan periode identik **\[R: ukuran sampel dapat disesuaikan\]** | DP-02 |
| TC-REAL-004 | Analisis end-to-end pada wilayah nyata yang sebanding | Skor atau alasan tidak layak sesuai aturan | AC-01 SRS |
| TC-REAL-005 | Kasus nyata tidak layak (periode/level berbeda) | Skor tidak muncul | AC-02 SRS |
| TC-REAL-006 | Titik usaha DS-04: koordinat dan kecocokan wilayah | Persentase invalid sesuai laporan; titik invalid tidak tampil | FR-I04 |
| TC-REAL-007 | Uji kewajaran hasil bersama pemilik produk | Hasil tidak kontraintuitif tanpa penjelasan | PRD 9 |

Kasus ini tidak memakai nilai harapan yang dikarang; harapan diturunkan dari perhitungan manual atas berkas sumber.

## 8. Otomasi dan CI

| Tahap CI | Isi | Gagal berarti |
| --- | --- | --- |
| 1. Statik | Lint, cek tipe, cek batas modul (domain bebas dependensi) | Build ditolak |
| 2. Unit + properti | TS-01, TS-02, validator, formatter | Build ditolak |
| 3. Integrasi | Kontainer PostGIS bersih; TS-05, TS-06, TS-08, otorisasi | Build ditolak |
| 4. Kontrak | Skema API dan payload AI | Build ditolak |
| 5. Keamanan | Audit ketergantungan, pemindaian rahasia | Build ditolak untuk temuan Tinggi/Kritis |
| 6. E2E | Playwright pada alur P0 (FLOW-01, FLOW-03, FLOW-04, FLOW-05) | Build ditolak; P1 dapat dijadwalkan malam |
| 7. Aksesibilitas | axe pada layar utama | Peringatan; berat = tolak |

Kebijakan: uji yang tidak stabil (flaky) dikarantina maksimal satu iterasi dan wajib diperbaiki; tidak dihapus tanpa ganti.

## 9. Manajemen Cacat

### 9.1 Tingkat Keparahan

| Tingkat | Definisi | Contoh | Target penanganan **\[R\]** |
| --- | --- | --- | --- |
| Kritis | Menghasilkan hasil salah yang tampak valid, kebocoran data, atau merusak data | Skor muncul pada data tidak layak; IDOR; impor menimpa data | Segera; menghalangi rilis |
| Tinggi | Fitur utama gagal tanpa solusi sementara | Ekspor PDF dan CSV keduanya gagal | Sebelum demo |
| Sedang | Fitur sebagian gagal atau ada solusi sementara | Sorotan peta-tabel tidak sinkron | Sebelum rilis berikutnya |
| Rendah | Kosmetik atau teks | Salah ketik | Sesuai kapasitas |

### 9.2 Alur

Ditemukan → dicatat (langkah, data, lingkungan, bukti) → dipilah → diperbaiki dengan uji regresi (TP-06) → diverifikasi → ditutup. Cacat yang berasal dari ambiguitas requirement dicatat juga di Decision Log.

## 10. Peran dan Tanggung Jawab

| Peran | Tanggung jawab |
| --- | --- |
| Pengembang | Menulis uji unit/integrasi, memperbaiki cacat, menjaga CI |
| Penguji/QA **\[T: dapat dirangkap pengembang pada tahap awal\]** | Menyusun kasus E2E, data uji, uji eksploratori, verifikasi cacat |
| Pemilik produk | Menyetujui hasil golden, kriteria keluar, dan hasil kewajaran data nyata |
| Data Admin | Menyiapkan data uji nyata, memverifikasi laporan kualitas |

Saat satu orang merangkap peran, pemisahan tetap dijaga dengan tinjauan sejawat atau penundaan verifikasi untuk perubahan skor dan golden file.

## 11. Metrik dan Pelaporan

| Metrik | Cara ukur | Ambang |
| --- | --- | --- |
| Kasus P0 lulus | Jumlah lulus / total P0 | 100% (EX-01) |
| Cakupan kode modul domain | Cakupan baris dan cabang | **\[T\]** ditetapkan setelah garis dasar; pada modul eligibility/skor cabang sebaiknya mendekati penuh |
| Cacat terbuka per tingkat | Pelacak | Sesuai EX-01 |
| Waktu eksekusi CI | Log CI | **\[T\]** |
| Uji tidak stabil | Jumlah karantina | Nol saat kriteria keluar |

Laporan uji per iterasi memuat: ringkasan hasil per suite, cacat baru/terbuka/tertutup, risiko tersisa, rekomendasi lanjut atau tahan. Cakupan kode bukan pengganti uji perilaku negatif yang tercantum di bagian 2.3.

## 12. Ketertelusuran

| Requirement/AC | Suite |
| --- | --- |
| FR-A, AC-A | TS-03 |
| FR-B, AC-B | TS-01, TS-03 |
| FR-C, AC-C | TS-03, TS-05 |
| FR-D, BR-01 s.d. BR-12, AC-D | TS-01, TS-02, TS-03 |
| FR-E, AC-E | TS-04 |
| FR-F, AC-F | TS-07 |
| FR-G/H, AC-G | TS-08 |
| FR-I, AC-I | TS-05 |
| NFR-S | TS-09 |
| NFR-P/R/A/M/U/C | TS-10, TS-02, bagian 6 |
| AC-01 s.d. AC-12 SRS | TS-01 s.d. TS-08 dan bagian 7 |
| IF-UI, UX-A | TS-03, TS-10 |

Setiap TC pada pelacak uji wajib memuat kolom Rujukan; requirement tanpa TC dianggap celah dan dicatat di backlog uji.

## 13. Risiko Pengujian

| ID | Risiko | Mitigasi |
| --- | --- | --- |
| TR-1 | Rumus skor belum final (Lampiran B SRS) sehingga golden belum bisa dibuat | Uji bentuk dan eligibility lebih dulu; golden skor dibuat setelah metode berversi disetujui |
| TR-2 | Data nyata belum lolos audit | Gunakan TD-01 s.d. TD-14 dan label DEMO; uji data nyata di bagian 7 menyusul |
| TR-3 | Tim kecil sehingga uji manual terbatas | Prioritaskan otomasi P0 dan uji negatif |
| TR-4 | Perilaku AI tidak deterministik | Uji pada validator dan fallback, bukan pada teks bebas |
| TR-5 | Sulit menguji PostGIS di CI | Kontainer PostGIS per job; fixture kecil |
| TR-6 | Kuota layanan gratis berubah | CI tidak bergantung layanan eksternal |
| TR-7 | Target kinerja belum teruji | Ukur dulu, tetapkan ambang setelah garis dasar |

## 14. Keputusan Terbuka

| ID | Keputusan | Dampak |
| --- | --- | --- |
| OQ-04 | Metode dan kategori skor | TC-DOM-032, golden |
| OQ-03 | Indikator wajib dan ambang kelengkapan | TC-DOM-016, TD-01 s.d. TD-05 |
| OQ-14 | Toleransi periode dan batas kesegaran | TC-DOM-003/004/012 |
| OQ-17 | Nilai N maksimum wilayah | TC-UI-011, TC-API-002 |
| OQ-20 (baru) | Ambang cakupan kode dan target kinerja | Kriteria keluar EX-08, EX-10 |
| OQ-21 (baru) | Apakah ada penguji khusus atau dirangkap | Bagian 10 |
| OQ-22 (baru) | Ukuran sampel verifikasi manual data nyata | TC-REAL-003 |
| OQ-23 (baru) | Jadwal uji penetrasi sebelum rilis publik | Cakupan 1.3 |

## 15. Riwayat Revisi

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 0.1 | 20 Okt 2026 | Draft awal berdasarkan PRD, SRS, SDD, Data Dictionary, dan UX Flow |
