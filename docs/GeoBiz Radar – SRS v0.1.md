# GeoBiz Radar — Software Requirements Specification (SRS)

**Versi:** 0.1 **Tanggal:** 20 Oktober 2026 **Status:** Draft untuk ditinjau **Rujukan:** PRD GeoBiz Radar v0.2 **Dokumen berikutnya:** Architecture/SDD (sesi 3)

## 0. Konvensi

- **Kata kunci:** WAJIB (must), SEBAIKNYA (should), DAPAT (may), sesuai RFC 2119.
- **ID:** FR-xxx kebutuhan fungsional, NFR-xxx nonfungsional, BR-xx aturan bisnis, ERR-xx kode galat, IF-xx antarmuka.
- **Prioritas:** M = Must, S = Should, C = Could (MVP hanya M dan S).
- **Status:** **\[K\]** terkonfirmasi di PRD, **\[R\]** rekomendasi, **\[T\]** terbuka (nilai akhir ditetapkan setelah audit data atau keputusan teknis).
- Setiap FR memuat kolom **PRD** untuk ketertelusuran ke PR-xx.

## 1. Pendahuluan

### 1.1 Tujuan

Dokumen ini menetapkan perilaku sistem GeoBiz Radar MVP secara terverifikasi: apa yang harus dilakukan sistem, aturan validasinya, respons galat, dan batas mutunya. Dokumen ini menjadi dasar SDD, backlog, dan test plan.

### 1.2 Lingkup

GeoBiz Radar MVP adalah aplikasi web WebGIS + BI + AI untuk membandingkan wilayah di Jawa Barat bagi keputusan usaha kafe/restoran. Mencakup: eksplorasi peta, perbandingan wilayah, pemeriksaan kelayakan data, skor bersyarat, penjelasan AI, ekspor PDF/CSV, dan pengelolaan prospek sederhana. Daftar hal yang ditunda mengikuti PRD bagian 5.2.

### 1.3 Definisi

| Istilah | Arti |
| --- | --- |
| Wilayah | Unit administratif (kab/kota, kecamatan, dst.) yang dapat dipilih |
| Indikator | Nilai terhitung dengan definisi, satuan, dan periode tetap |
| Dataset | Kumpulan data bersumber, berversi, beratribusi |
| Keterbandingan | Syarat definisi, satuan, periode, tingkat geografis cukup sama |
| Hasil kanonis | Satu hasil analisis tersimpan yang menjadi sumber tunggal UI, PDF, CSV |
| Eligibility | Pemeriksaan kelayakan data sebelum indikator/skor dihitung |
| Metode skor | Aturan penilaian berversi (misalnya `scoring_v0.1`) |
| Mode terstandar | Hanya indikator dan wilayah yang lolos keterbandingan |
| Mode eksploratif | Menampilkan data apa adanya tanpa skor atau peringkat |
| Data DEMO | Data sintetis berlabel, bukan analisis tervalidasi |

## 2. Gambaran Umum Sistem

### 2.1 Aktor

| Aktor | Deskripsi | Hak |
| --- | --- | --- |
| Pengunjung | Pengguna tanpa akun | Eksplorasi, analisis sesi, ekspor (tidak dapat menyimpan) **\[T: tergantung OQ-05\]** |
| Pengguna terdaftar | Pemilik akun | Semua fitur pengunjung + simpan prospek, catatan, status |
| Admin data | Pengelola dataset | Impor, validasi, penetapan status dataset (di luar UI publik pada MVP; boleh via skrip/CLI) |
| Penyedia AI | Layanan eksternal opsional | Menerima payload bukti terstruktur |

### 2.2 Konteks dan Asumsi

- Aplikasi berjalan lokal tanpa layanan berbayar **\[K\]**.
- Pipeline data berjalan terpisah dari alur pengguna (impor dan validasi dilakukan sebelum analisis).
- Cakupan data awal ditentukan hasil audit DS-01 dan DS-04 **\[T\]**.
- Bahasa antarmuka Indonesia **\[K\]**.

### 2.3 Batasan

- Skor adalah alat penyaringan awal, bukan prediksi omzet atau laba.
- AI tidak boleh menghitung skor atau mengarang nilai indikator.
- Tidak ada billing, CRM penuh, kolaborasi tim, atau bobot skor kustom pada MVP.

## 3. Pemodelan Domain Singkat

Entitas utama (detail skema ada di Data Dictionary):

| Entitas | Peran |
| --- | --- |
| Dataset, DatasetVersion | Sumber data, versi, metadata lisensi, status audit |
| Region | Wilayah dan geometri, level administratif, kode wilayah |
| Indicator, IndicatorDefinition | Definisi, satuan, rumus, aturan kesegaran |
| IndicatorValue | Nilai per wilayah per periode + status nilai |
| BusinessPoint | Titik usaha (nama, alamat, koordinat, tahun) bila DS-04 lolos |
| ScoringMethod | Versi metode dan parameternya |
| Analysis | Hasil kanonis: wilayah, indikator, versi data/metode, status kelayakan |
| Prospect | Analisis tersimpan + catatan + status |
| Report | Artefak ekspor turunan dari Analysis |

### 3.1 Status Nilai Data (WAJIB dibedakan)

| Status | Makna | Boleh dihitung? |
| --- | --- | --- |
| `VALID` | Nilai tersedia dan lolos validasi | Ya |
| `ZERO` | Nilai nol yang sah | Ya |
| `MISSING` | Data tidak tersedia | Tidak |
| `NOT_APPLICABLE` | Tidak berlaku untuk wilayah tersebut | Tidak |
| `STALE` | Periode melewati batas kesegaran indikator | Bersyarat (tampil dengan peringatan, tidak masuk skor) |
| `INVALID` | Gagal validasi (koordinat/satuan/rentang) | Tidak |

## 4. Kebutuhan Fungsional

### 4.1 FR-A: Dashboard dan Eksplorasi Wilayah (PR-01)

| ID | Kebutuhan | Prior. | Kriteria penerimaan |
| --- | --- | --- | --- |
| FR-A01 | Sistem WAJIB menampilkan peta interaktif (zoom, geser) dengan batas wilayah Jawa Barat yang tersedia | M | Peta tampil dengan batas wilayah; interaksi dasar berfungsi |
| FR-A02 | Sistem WAJIB menyediakan pencarian wilayah berdasarkan nama | M | Hasil pencarian muncul; pilih hasil memusatkan peta |
| FR-A03 | Sistem WAJIB memilih wilayah dengan klik peta atau daftar | M | Wilayah terpilih tersorot dan masuk daftar pilihan |
| FR-A04 | Sistem WAJIB menampilkan status ketersediaan data per wilayah (lengkap, sebagian, tidak ada) | M | Setiap wilayah menampilkan jumlah indikator tersedia dari yang diharapkan |
| FR-A05 | Sistem WAJIB memuat dua cakupan visual: wilayah bersumber data versus tanpa data (tidak bernilai nol) | M | Wilayah tanpa data berbeda secara visual dari wilayah bernilai nol |
| FR-A06 | Sistem SEBAIKNYA menampilkan titik usaha pada peta bila DS-04 berstatus DITERIMA/BERSYARAT | S | Titik tampil dengan label tahun dan peringatan cakupan |
| FR-A07 | Sistem WAJIB menampilkan label DEMO pada semua tampilan berbasis data sintetis | M | Label terlihat di peta, tabel, dan ekspor |

### 4.2 FR-B: Analisis dan Perbandingan (PR-02)

| ID | Kebutuhan | Prior. | Kriteria penerimaan |
| --- | --- | --- | --- |
| FR-B01 | Sistem WAJIB menyediakan pemilihan skenario analisis (MVP: kafe/restoran) | M | Skenario terpilih menentukan set indikator |
| FR-B02 | Sistem WAJIB memilih tingkat geografis sebelum memilih wilayah | M | Wilayah yang tampil sesuai tingkat terpilih |
| FR-B03 | Sistem WAJIB mengizinkan pemilihan 2 sampai N wilayah **\[T: N awal 5, ditetapkan setelah uji kinerja\]** | M | Di bawah 2 wilayah ditolak dengan ERR-102 |
| FR-B04 | Sistem WAJIB menampilkan tabel perbandingan indikator per wilayah dengan satuan, periode, dan status nilai | M | Setiap sel memuat nilai, satuan, periode, status |
| FR-B05 | Sistem WAJIB menjalankan pemeriksaan keterbandingan (BR-01 s.d. BR-05) sebelum perbandingan terstandar | M | Hasil pemeriksaan tampil per indikator |
| FR-B06 | Sistem WAJIB menyediakan mode terstandar dan mode eksploratif | M | Mode terstandar hanya memuat indikator lolos; eksploratif memuat semua tanpa peringkat |
| FR-B07 | Sistem WAJIB menampilkan peta dan tabel berdampingan dengan sinkronisasi sorotan wilayah | S | Menyorot baris menyorot wilayah di peta, dan sebaliknya |
| FR-B08 | Sistem WAJIB menjelaskan alasan indikator dikeluarkan dari mode terstandar | M | Alasan terkait kode (mis. PERIODE\_BERBEDA) tampil |

### 4.3 FR-C: Kualitas Data dan Provenance (PR-03)

| ID | Kebutuhan | Prior. | Kriteria penerimaan |
| --- | --- | --- | --- |
| FR-C01 | Setiap nilai indikator WAJIB dapat ditelusuri ke dataset, versi, penerbit, periode referensi, dan tanggal akses | M | Panel provenance tampil dari setiap nilai |
| FR-C02 | Sistem WAJIB membedakan periode referensi, tanggal publikasi, dan tanggal unduh | M | Ketiganya tersimpan dan tampil terpisah |
| FR-C03 | Sistem WAJIB menampilkan status nilai sesuai bagian 3.1 | M | Enam status tampil dengan ikon/label berbeda |
| FR-C04 | Sistem WAJIB menampilkan atribusi dan ketentuan lisensi dataset | M | Atribusi muncul di UI dan ekspor |
| FR-C05 | Sistem WAJIB menampilkan status audit dataset: DITERIMA, BERSYARAT, PERLU\_PERBAIKAN, DITOLAK | M | Dataset DITOLAK tidak dapat dipakai dalam analisis |
| FR-C06 | Sistem WAJIB menampilkan ringkasan kelengkapan per indikator berdasarkan definisi eksplisit (BR-06) | M | Rumus kelengkapan tercatat di metadata indikator |
| FR-C07 | Sistem WAJIB menandai dataset yang melewati batas kesegaran (STALE) | M | Peringatan kedaluwarsa tampil dan indikator tidak masuk skor |

### 4.4 FR-D: Penilaian Potensi (PR-04)

| ID | Kebutuhan | Prior. | Kriteria penerimaan |
| --- | --- | --- | --- |
| FR-D01 | Sistem WAJIB menghitung indikator dengan fungsi deterministik di modul analisis terpisah dari UI | M | Input sama menghasilkan output sama (uji regresi) |
| FR-D02 | Sistem WAJIB menjalankan pemeriksaan eligibility skor (BR-07) sebelum skor dihitung | M | Hasil pemeriksaan tersimpan di Analysis |
| FR-D03 | Sistem WAJIB menampilkan skor/kategori/peringkat hanya jika semua syarat eligibility terpenuhi | M | Uji negatif: tanpa syarat, tidak ada skor |
| FR-D04 | Jika tidak layak, sistem WAJIB menampilkan status `TIDAK_DAPAT_DINILAI` beserta alasan yang dapat diperbaiki pengguna | M | Alasan tampil dengan kode ERR-2xx |
| FR-D05 | Sistem WAJIB mencatat versi metode, versi dataset, dan parameter pada setiap Analysis | M | Analysis memuat `method_version` dan `dataset_versions` |
| FR-D06 | Sistem WAJIB menyajikan faktor pendukung, faktor pembatas, dan informasi yang belum tersedia | M | Tiga daftar tampil; berasal dari aturan, bukan AI |
| FR-D07 | Sistem WAJIB memperlakukan data MISSING sebagai tidak diketahui, bukan nol | M | Uji: nilai MISSING tidak mengubah skor ke nol |
| FR-D08 | Sistem WAJIB menyediakan metode awal berupa aturan transparan **\[T: rumus dan kategori ditetapkan di Lampiran B setelah audit\]** | M | Dokumentasi metode berversi tersedia |
| FR-D09 | Sistem WAJIB menampilkan penafian bahwa skor bukan prediksi keberhasilan usaha | M | Penafian terlihat di samping skor dan di PDF |
| FR-D10 | Sistem TIDAK BOLEH menyediakan bobot skor kustom pada MVP | M | Tidak ada kontrol bobot di UI/API |

### 4.5 FR-E: Penjelasan AI (PR-05)

| ID | Kebutuhan | Prior. | Kriteria penerimaan |
| --- | --- | --- | --- |
| FR-E01 | Sistem WAJIB membentuk payload bukti terstruktur (angka, status, sumber, periode, alasan) dari hasil kanonis | M | Payload dapat diperiksa dan divalidasi skema |
| FR-E02 | AI WAJIB hanya menerima dan merujuk payload tersebut | M | Prompt tidak memuat data di luar payload |
| FR-E03 | Sistem WAJIB memvalidasi keluaran AI: angka dan nama wilayah dalam teks harus ada di payload | M | Keluaran gagal validasi diganti fallback |
| FR-E04 | Sistem WAJIB menyediakan fallback penjelasan berbasis templat bila AI gagal, timeout, atau tidak dikonfigurasi | M | Analisis inti tetap selesai tanpa AI |
| FR-E05 | Sistem WAJIB melabeli teks hasil AI dan memisahkannya dari angka kanonis | M | Label "Dibuat dengan bantuan AI" tampil |
| FR-E06 | AI TIDAK BOLEH menghitung skor, mengubah peringkat, atau menyatakan prediksi omzet/laba | M | Uji prompt-injection dan uji klaim terlarang |
| FR-E07 | Provider AI WAJIB berada di balik adapter dan dapat dinonaktifkan melalui konfigurasi | M | Pergantian provider tanpa mengubah modul analisis |
| FR-E08 | Sistem SEBAIKNYA menyediakan ringkasan umum dan detail teknis | S | Dua tingkat penjelasan tersedia |

### 4.6 FR-F: Pelaporan (PR-06)

| ID | Kebutuhan | Prior. | Kriteria penerimaan |
| --- | --- | --- | --- |
| FR-F01 | Sistem WAJIB mengekspor PDF dari Analysis kanonis | M | PDF memuat wilayah, tabel, skor/status, sumber, periode, penafian |
| FR-F02 | Sistem WAJIB mengekspor CSV dari Analysis kanonis | M | CSV memuat nilai, satuan, periode, status, sumber |
| FR-F03 | PDF, CSV, dan dashboard WAJIB konsisten (nilai sama) | M | Uji rekonsiliasi otomatis lolos |
| FR-F04 | Ekspor WAJIB memuat versi metode, versi dataset, tanggal analisis, dan label DEMO bila relevan | M | Metadata ada di header |
| FR-F05 | Ekspor WAJIB memuat atribusi dan catatan lisensi | M | Atribusi hadir |
| FR-F06 | Ekspor WAJIB memakai pengodean UTF-8 dan format angka yang tidak ambigu | M | CSV terbuka benar di spreadsheet umum |
| FR-F07 | Sistem WAJIB menolak ekspor dataset yang lisensinya melarang redistribusi | M | ERR-4xx tampil dan ekspor dibatalkan atau dibatasi |

### 4.7 FR-G: Prospek (PR-07)

| ID | Kebutuhan | Prior. | Kriteria penerimaan |
| --- | --- | --- | --- |
| FR-G01 | Pengguna terdaftar WAJIB dapat menyimpan Analysis sebagai Prospek | M | Prospek muncul di daftar |
| FR-G02 | Prospek WAJIB menyimpan salinan hasil kanonis (snapshot), bukan hanya referensi ke data terbaru | M | Membuka ulang menampilkan hasil yang sama persis |
| FR-G03 | Pengguna WAJIB dapat menambah, mengubah, dan menghapus catatan prospek | M | CRUD catatan berfungsi |
| FR-G04 | Status prospek WAJIB salah satu: BARU, DIPERTIMBANGKAN, SURVEI, DITOLAK, DIPILIH | M | Nilai di luar daftar ditolak |
| FR-G05 | Pengguna WAJIB dapat membuka ulang dan menghapus prospek miliknya | M | Hanya pemilik yang dapat mengakses (NFR-S02) |
| FR-G06 | Sistem WAJIB menandai prospek yang memakai dataset lebih lama dari versi terbaru | S | Banner "data telah diperbarui" tampil |
| FR-G07 | Sistem TIDAK BOLEH memuat pipeline penjualan, tugas, atau kolaborasi tim | M | Fitur tidak ada |

### 4.8 FR-H: Akun dan Sesi **\[T: OQ-05\]**

| ID | Kebutuhan | Prior. | Kriteria penerimaan |
| --- | --- | --- | --- |
| FR-H01 | Sistem WAJIB menyediakan mekanisme autentikasi untuk menyimpan prospek | M | Pengguna dapat masuk dan keluar |
| FR-H02 | Sistem WAJIB mengelola sesi dengan kedaluwarsa dan pembatalan | M | Sesi berakhir sesuai kebijakan |
| FR-H03 | Sistem WAJIB meminimalkan data pribadi yang dikumpulkan | M | Hanya data yang diperlukan disimpan |
| FR-H04 | Pengguna SEBAIKNYA dapat menghapus akun dan seluruh data miliknya | S | Penghapusan menyeluruh teruji |

### 4.9 FR-I: Administrasi Data (Pipeline Impor)

| ID | Kebutuhan | Prior. | Kriteria penerimaan |
| --- | --- | --- | --- |
| FR-I01 | Sistem WAJIB mengimpor berkas dataset dengan mencatat URL sumber, tanggal akses, checksum, dan versi | M | Metadata impor tersimpan |
| FR-I02 | Sistem WAJIB menghasilkan laporan kualitas: jumlah baris, nilai kosong, duplikasi, koordinat tidak valid, cakupan wilayah | M | Laporan terbit tiap impor |
| FR-I03 | Sistem WAJIB menyimpan status audit dataset dan alasannya | M | Status dapat diubah hanya oleh admin data |
| FR-I04 | Sistem WAJIB memvalidasi koordinat (rentang Jawa Barat, urutan lat/lon, bukan 0,0) | M | Koordinat invalid berstatus INVALID |
| FR-I05 | Sistem WAJIB memetakan data ke Region melalui kode wilayah resmi, bukan pencocokan nama bebas | M | Baris tanpa pemetaan dilaporkan |
| FR-I06 | Impor WAJIB idempoten (impor ulang berkas yang sama tidak menggandakan data) | M | Uji impor dua kali menghasilkan data sama |
| FR-I07 | Sistem WAJIB mencatat catatan audit (siapa, kapan, apa) untuk perubahan status dataset | S | Log tersedia |

## 5. Aturan Bisnis

### 5.1 Keterbandingan (untuk perbandingan terstandar)

| ID | Aturan | Kode alasan jika gagal |
| --- | --- | --- |
| BR-01 | Semua wilayah memiliki tingkat geografis sama | TINGKAT\_BERBEDA |
| BR-02 | Indikator memakai definisi dan satuan sama | DEFINISI\_BERBEDA |
| BR-03 | Periode referensi sama atau berselisih dalam toleransi per indikator **\[T\]** | PERIODE\_BERBEDA |
| BR-04 | Sumber dataset dan versi dapat dibandingkan (atau dilaporkan terpisah) | SUMBER\_BERBEDA |
| BR-05 | Nilai indikator berstatus VALID atau ZERO pada semua wilayah | NILAI\_TIDAK\_LENGKAP |

### 5.2 Kelengkapan dan Kesegaran

| ID | Aturan |
| --- | --- |
| BR-06 | Kelengkapan = jumlah wilayah/unit berstatus VALID atau ZERO dibagi jumlah wilayah/unit yang diharapkan menurut definisi indikator; penyebut dan pembilang disimpan |
| BR-08 | Setiap indikator memiliki batas kesegaran (tahun maksimum selisih) **\[T: ditetapkan per indikator setelah audit\]**; di luar batas berstatus STALE |
| BR-09 | Ambang kelengkapan minimum untuk skor ditetapkan per indikator wajib **\[T\]** dan tidak boleh berupa angka yang dipilih tanpa dasar tertulis |

### 5.3 Eligibility Skor

| ID | Aturan |
| --- | --- |
| BR-07 | Skor dihitung hanya jika: (a) metode skor aktif dan terdokumentasi; (b) seluruh indikator wajib metode lolos BR-01 s.d. BR-05; (c) tidak ada indikator wajib berstatus MISSING, STALE, atau INVALID; (d) dataset sumber berstatus DITERIMA atau BERSYARAT; (e) kelengkapan memenuhi BR-09; (f) minimal 2 wilayah memenuhi seluruh syarat |
| BR-10 | Peringkat hanya dibuat untuk set wilayah yang seluruhnya memenuhi BR-07 |
| BR-11 | Jumlah pesaing tinggi tidak otomatis bernilai buruk; arah pengaruh indikator kompetisi ditetapkan eksplisit dan terdokumentasi dalam metode **\[T\]** |
| BR-12 | Hasil dengan data DEMO tidak boleh diberi skor yang tampil sebagai hasil bisnis tervalidasi |

### 5.4 Pengelolaan Hasil

| ID | Aturan |
| --- | --- |
| BR-13 | Analysis bersifat tak berubah (immutable) setelah dibuat; perubahan wilayah/data menghasilkan Analysis baru |
| BR-14 | Dashboard, PDF, CSV, dan penjelasan AI semuanya diturunkan dari satu Analysis |

## 6. Kebutuhan Antarmuka

### 6.1 Antarmuka Pengguna (IF-UI)

| ID | Kebutuhan |
| --- | --- |
| IF-UI01 | Bahasa Indonesia sebagai bahasa utama |
| IF-UI02 | Status loading, kosong, galat, dan data tidak memadai tersedia di setiap tampilan data |
| IF-UI03 | Sumber dan keterbatasan ditampilkan dekat hasil, bukan hanya di halaman catatan |
| IF-UI04 | Visualisasi tidak boleh menyiratkan presisi melebihi kualitas data (mis. tidak ada desimal berlebih, legenda mencantumkan periode) |
| IF-UI05 | Aksesibilitas dasar: kontras memadai, navigasi keyboard untuk kontrol utama, label teks pada ikon status **\[R\]** |
| IF-UI06 | Tata letak responsif untuk desktop dan tablet; ponsel DAPAT diprioritaskan setelah MVP **\[T\]** |

### 6.2 Antarmuka Perangkat Lunak (IF-SW)

| ID | Antarmuka | Catatan |
| --- | --- | --- |
| IF-SW01 | Adapter sumber data (berkas lokal CSV/GeoJSON, API BPS/portal data) | Setiap adapter menghasilkan format kanonis dan metadata provenance |
| IF-SW02 | Adapter basemap | Penyedia dipilih setelah ketentuan penggunaan diperiksa **\[T: OQ-06\]** |
| IF-SW03 | Adapter AI | Opsional; dapat dinonaktifkan **\[T: OQ-09\]** |
| IF-SW04 | Pembuat PDF | Library dipilih di SDD **\[T: OQ-07\]** |
| IF-SW05 | Basis data PostgreSQL/PostGIS | Rekomendasi **\[R\]** |

Kontrak API terperinci ada di dokumen API Contract.

## 7. Kebutuhan Nonfungsional

Angka bertanda **\[T\]** adalah target awal yang harus dikalibrasi setelah pengukuran pada perangkat uji.

### 7.1 Kinerja

| ID | Kebutuhan | Target |
| --- | --- | --- |
| NFR-P01 | Waktu muat awal peta pada jaringan lokal | ≤ 3 dtk **\[T\]** |
| NFR-P02 | Perhitungan indikator dan skor untuk N wilayah | ≤ 2 dtk **\[T\]** |
| NFR-P03 | Pembuatan PDF | ≤ 15 dtk **\[T\]** |
| NFR-P04 | Ukuran payload geometri disederhanakan sesuai level zoom | Ditetapkan di SDD |

### 7.2 Keamanan dan Privasi

| ID | Kebutuhan |
| --- | --- |
| NFR-S01 | Seluruh akses data tersimpan diperiksa di server, bukan hanya di klien |
| NFR-S02 | Prospek dan catatan hanya dapat diakses pemiliknya |
| NFR-S03 | Input divalidasi di server (skema, rentang, panjang); parameter query memakai binding, bukan penyambungan string |
| NFR-S04 | Kata sandi (bila dipakai) disimpan dengan hash adaptif; rahasia konfigurasi tidak masuk repositori |
| NFR-S05 | Teks yang berasal dari dataset eksternal dan keluaran AI di-escape saat dirender (cegah XSS) |
| NFR-S06 | Payload ke AI tidak memuat data pribadi pengguna |
| NFR-S07 | Header keamanan dasar dan kebijakan CORS yang ketat pada lingkungan non-lokal **\[R\]** |
| NFR-S08 | Pembatasan laju pada endpoint AI dan ekspor **\[R\]** |

### 7.3 Keandalan dan Ketahanan

| ID | Kebutuhan |
| --- | --- |
| NFR-R01 | Kegagalan AI, basemap, atau pembuat PDF tidak menghentikan analisis inti dan CSV |
| NFR-R02 | Kesalahan impor dataset tidak merusak data versi sebelumnya (transaksional) |
| NFR-R03 | Penyimpanan Prospek dan Analysis bersifat atomik |

### 7.4 Reproduksibilitas dan Auditabilitas

| ID | Kebutuhan |
| --- | --- |
| NFR-A01 | Analysis yang sama (data, versi metode, parameter) menghasilkan hasil identik |
| NFR-A02 | Versi dataset dan metode dapat diperiksa dari setiap hasil |
| NFR-A03 | Perubahan metode skor menaikkan versi metode dan menambah uji regresi |

### 7.5 Kemudahan Pemeliharaan

| ID | Kebutuhan |
| --- | --- |
| NFR-M01 | Logika domain (eligibility, indikator, skor) terpisah dari UI dan infrastruktur |
| NFR-M02 | Cakupan uji unit untuk modul domain **\[T: target persen ditetapkan di Test Plan\]** |
| NFR-M03 | Konfigurasi lingkungan terdokumentasi; pengaturan awal lokal dapat diselesaikan dengan langkah terdokumentasi |
| NFR-M04 | Ketergantungan eksternal berbayar bukan prasyarat dev lokal |

### 7.6 Kegunaan

| ID | Kebutuhan |
| --- | --- |
| NFR-U01 | Pengguna uji dapat menjelaskan mengapa sebuah skor tidak muncul |
| NFR-U02 | Istilah teknis dilengkapi penjelasan singkat (tooltip/glosarium) |
| NFR-U03 | Target keberhasilan tugas dan skor kegunaan ditetapkan setelah uji awal **\[T\]** |

### 7.7 Kompatibilitas dan Portabilitas

| ID | Kebutuhan |
| --- | --- |
| NFR-C01 | Mendukung dua versi mayor terbaru peramban utama (Chrome, Firefox, Edge, Safari) **\[R\]** |
| NFR-C02 | Basis data dan aplikasi dapat dijalankan lewat kontainer atau skrip pengaturan lokal **\[R\]** |

## 8. Penanganan Galat

| Kode | Kondisi | Perilaku sistem |
| --- | --- | --- |
| ERR-101 | Wilayah tidak dikenal | Tolak; tampilkan pesan |
| ERR-102 | Kurang dari 2 wilayah dipilih | Tolak analisis perbandingan |
| ERR-103 | Jumlah wilayah melebihi batas | Tolak; sebut batas |
| ERR-201 | Indikator wajib berstatus MISSING | Analysis tersimpan dengan `TIDAK_DAPAT_DINILAI`; tampilkan alasan |
| ERR-202 | Periode tidak sebanding | Keluarkan indikator dari mode terstandar; tampilkan alasan |
| ERR-203 | Dataset berstatus DITOLAK/PERLU\_PERBAIKAN | Blokir pemakaian dalam skor |
| ERR-204 | Nilai STALE | Peringatan; tidak ikut skor |
| ERR-301 | AI tidak tersedia/timeout | Gunakan fallback templat; analisis tetap berhasil |
| ERR-302 | Keluaran AI gagal validasi | Buang keluaran; gunakan fallback |
| ERR-401 | Lisensi dataset membatasi ekspor | Batasi atau tolak ekspor |
| ERR-501 | Pembuatan PDF gagal | Tawarkan CSV; catat galat |
| ERR-601 | Prospek tidak ditemukan atau bukan milik pengguna | Kembalikan akses ditolak/tidak ditemukan tanpa membocorkan keberadaan |
| ERR-701 | Impor dataset gagal validasi skema | Batalkan transaksi; laporkan baris bermasalah |

Pesan galat kepada pengguna WAJIB berbahasa Indonesia, tidak membocorkan detail internal, dan memberi langkah tindak lanjut bila ada.

## 9. Kebutuhan Data

| ID | Kebutuhan |
| --- | --- |
| DR-01 | Skema kanonis menyimpan kode wilayah resmi, periode, satuan, sumber, versi, status nilai |
| DR-02 | Geometri disimpan dengan sistem koordinat terdokumentasi (mis. EPSG:4326 untuk penyimpanan dan tampilan web) **\[R\]** |
| DR-03 | Berkas asli disimpan beserta checksum untuk audit |
| DR-04 | Data sintetis dipisahkan jelas (penanda sumber `DEMO`) dan tidak tercampur dengan data nyata |
| DR-05 | Retensi data pengguna dan kebijakan penghapusan ditetapkan sebelum rilis publik **\[T\]** |

## 10. Skenario Penerimaan Tingkat Sistem

| ID | Skenario | Hasil yang diharapkan | FR/BR |
| --- | --- | --- | --- |
| AC-01 | Pilih 3 wilayah dengan data lengkap dan sebanding | Skor/kategori tampil dengan metode dan sumber | FR-B, FR-D, BR-07 |
| AC-02 | Pilih wilayah dengan periode berbeda pada indikator wajib | Tidak ada skor; alasan PERIODE\_BERBEDA | BR-03, FR-D04 |
| AC-03 | Satu wilayah memiliki indikator MISSING | Tidak ada skor; nilai tidak dianggap nol | FR-D07, BR-05 |
| AC-04 | Dataset DS-04 berstatus DITOLAK | Titik usaha tidak tampil; kompetisi dikeluarkan | FR-C05, ERR-203 |
| AC-05 | AI nonaktif | Penjelasan templat tampil; analisis selesai | FR-E04, NFR-R01 |
| AC-06 | Keluaran AI memuat angka tidak ada di payload | Keluaran ditolak; fallback dipakai | FR-E03 |
| AC-07 | Ekspor PDF dan CSV dari Analysis yang sama | Nilai identik dengan dashboard | FR-F03, BR-14 |
| AC-08 | Simpan prospek lalu dataset diperbarui | Prospek menampilkan snapshot lama dan banner pembaruan | FR-G02, FR-G06 |
| AC-09 | Pengguna B membuka prospek pengguna A | Akses ditolak | NFR-S02, ERR-601 |
| AC-10 | Impor berkas yang sama dua kali | Tidak ada duplikasi | FR-I06 |
| AC-11 | Data DEMO dipakai | Label DEMO di UI, PDF, CSV | FR-A07, BR-12 |
| AC-12 | Analisis diulang dengan data dan metode sama | Hasil identik | NFR-A01 |

Kriteria penerimaan per fitur yang lebih rinci akan dikembangkan di dokumen UX Flow & Acceptance Criteria dan Test Plan.

## 11. Matriks Ketertelusuran PRD ke SRS

| PRD | Kebutuhan SRS |
| --- | --- |
| PR-01 | FR-A01 s.d. FR-A07 |
| PR-02 | FR-B01 s.d. FR-B08, BR-01 s.d. BR-05 |
| PR-03 | FR-C01 s.d. FR-C07, BR-06, BR-08 |
| PR-04 | FR-D01 s.d. FR-D10, BR-07, BR-09 s.d. BR-12 |
| PR-05 | FR-E01 s.d. FR-E08 |
| PR-06 | FR-F01 s.d. FR-F07, BR-14 |
| PR-07 | FR-G01 s.d. FR-G07, FR-H01 s.d. FR-H04 |
| PR-08 s.d. PR-13 | IF-UI01 s.d. IF-UI06, FR-A07 |
| PR-14, PR-15 | NFR-M04, NFR-R01 |
| PR-16 | BR-13, BR-14, FR-F03 |
| Kebutuhan data/audit (PRD bagian 8) | FR-I01 s.d. FR-I07, DR-01 s.d. DR-05 |

## 12. Keputusan Terbuka yang Mempengaruhi SRS

| ID | Keputusan | Dampak pada SRS |
| --- | --- | --- |
| OQ-01 | Tingkat geografis awal | FR-B02, BR-01 |
| OQ-02 | Dataset yang lolos audit | FR-A06, FR-C05, AC-04 |
| OQ-03 | Indikator wajib dan ambang kelengkapan | BR-07, BR-09 |
| OQ-04 | Metode dan kategori skor | FR-D08, Lampiran B |
| OQ-05 | Autentikasi dan penyimpanan pengguna | FR-H, aktor Pengunjung |
| OQ-06 | Penyedia basemap | IF-SW02 |
| OQ-07 | Library PDF | IF-SW04, NFR-P03 |
| OQ-09 | Provider AI | IF-SW03, NFR-S06 |

## Lampiran A. Daftar Kode Alasan Ketidaklayakan

`TINGKAT_BERBEDA`, `DEFINISI_BERBEDA`, `PERIODE_BERBEDA`, `SUMBER_BERBEDA`, `NILAI_TIDAK_LENGKAP`, `INDIKATOR_STALE`, `DATASET_TIDAK_LOLOS_AUDIT`, `KELENGKAPAN_DI_BAWAH_AMBANG`, `WILAYAH_KURANG_DARI_DUA`, `METODE_TIDAK_AKTIF`, `DATA_DEMO`.

## Lampiran B. Metode Skor Awal (Placeholder)

Bagian ini sengaja belum berisi rumus. Diisi setelah audit DS-01 dan DS-04 menetapkan indikator yang dapat dihitung. Isi minimal yang wajib ada saat diisi: daftar indikator wajib dan opsional, arah pengaruh tiap indikator (termasuk kompetisi, lihat BR-11), cara normalisasi, penanganan nilai hilang, kategori hasil, contoh perhitungan, dan versi (`scoring_v0.1`).

## Riwayat Revisi

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 0.1 | 20 Okt 2026 | Draft awal SRS berdasarkan PRD v0.2 |
