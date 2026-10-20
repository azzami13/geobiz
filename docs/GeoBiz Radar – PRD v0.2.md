# GeoBiz Radar — Product Requirements Document (PRD)

**Versi:** 0.2 (baseline development) **Tanggal:** 20 Oktober 2026 **Status:** Draft untuk ditinjau **Cakupan:** MVP — analisis potensi wilayah untuk investasi/ekspansi usaha kafe/restoran di Jawa Barat **Dokumen berikutnya:** SRS (sesi 2), lalu Architecture/SDD, Data Dictionary, UX & Acceptance Criteria, Test Plan, Backlog, Decision Log, API Contract.

## 0. Cara Membaca Dokumen

Setiap pernyataan diberi status:

- **\[K\] Terkonfirmasi** — sudah disepakati pada percakapan sebelumnya.
- **\[R\] Rekomendasi** — usulan teknis/produk yang belum final.
- **\[T\] Terbuka** — harus divalidasi sebelum diputuskan.

Identitas requirement tingkat produk memakai awalan **PR-xx** agar dapat ditelusuri ke SRS (FR-xx / NFR-xx).

## 1. Ringkasan Produk

GeoBiz Radar adalah platform WebGIS, Business Intelligence (BI), dan AI yang membantu pengguna memahami dan membandingkan potensi wilayah untuk mendukung keputusan bisnis. Platform menyatukan data geografis, statistik wilayah, informasi usaha, analisis indikator, dan penjelasan berbantuan AI dalam satu alur kerja. **\[K\]**

Pada MVP, fokus utama adalah membantu UMKM atau calon pengusaha membandingkan beberapa wilayah sebelum membuka/mengembangkan kafe, restoran, atau tempat makan. **\[K\]**

Keluaran analisis meliputi:

- Perbandingan indikator antarwilayah beserta sumber, periode, dan kualitas data.
- Skor/kategori potensi **hanya jika** syarat kelayakan data terpenuhi.
- Penjelasan faktor pendukung, faktor pembatas, dan informasi yang belum tersedia.
- Dashboard serta laporan PDF/CSV.
- Penyimpanan hasil analisis sebagai prospek sederhana (catatan dan status).

**Penafian produk:** GeoBiz Radar adalah alat bantu penyaringan awal, bukan jaminan keberhasilan usaha dan bukan prediktor omzet atau keuntungan.

## 2. Latar Belakang dan Masalah

Calon pengusaha menimbang banyak faktor saat memilih lokasi, tetapi datanya tersebar dan sulit dibandingkan.

| # | Masalah | Dampak |
| --- | --- | --- |
| M1 | Data relevan tersebar di banyak portal dan format | Riset memakan waktu, rawan salah baca |
| M2 | Periode, definisi, dan tingkat geografis data berbeda | Perbandingan antarwilayah tidak adil |
| M3 | Peta sebaran usaha tidak menjelaskan arti bisnisnya | Pengguna sulit mengambil keputusan |
| M4 | Rekomendasi AI generik tidak dapat diverifikasi | Risiko keputusan berdasar klaim keliru |
| M5 | Hasil riset tidak terdokumentasi | Sulit dievaluasi dan ditindaklanjuti |

## 3. Visi, Tujuan, dan Ukuran Keberhasilan

### 3.1 Visi

Menjadi platform analisis wilayah dan intelijen bisnis yang membantu pengambilan keputusan berbasis data geografis dengan bukti yang dapat ditelusuri.

### 3.2 Tujuan MVP

1. Membuktikan data publik yang layak dapat dipakai untuk analisis wilayah.
2. Menyediakan alur perbandingan beberapa wilayah.
3. Menampilkan hasil yang transparan dan dapat ditelusuri.
4. Menjadikan AI pendamping interpretasi, bukan pengganti perhitungan.
5. Menghasilkan laporan yang dapat digunakan kembali.
6. Membangun fondasi teknis yang dapat berkembang menjadi SaaS.

### 3.3 Kriteria Keberhasilan Awal

| ID | Kriteria | Cara Ukur |
| --- | --- | --- |
| KS-01 | Pengguna dapat membandingkan minimal 3 wilayah dengan data tervalidasi | Uji end-to-end |
| KS-02 | Setiap indikator punya definisi dan metadata sumber | Pemeriksaan data dictionary |
| KS-03 | Sistem menolak peringkat saat syarat keterbandingan tidak terpenuhi | Uji skenario negatif |
| KS-04 | Hasil dapat direproduksi dengan versi data dan metode yang sama | Uji regresi hasil kanonis |
| KS-05 | PDF dan CSV konsisten dengan dashboard | Uji rekonsiliasi ekspor |
| KS-06 | Pengguna dapat menyimpan analisis, catatan, dan status | Uji fungsional |
| KS-07 | Pengguna uji memahami hasil dan keterbatasan data | Uji kegunaan |

Target kuantitatif (waktu respons, tingkat keberhasilan tugas, skor kegunaan) **\[T\]** ditetapkan setelah pengujian awal.

## 4. Pengguna Sasaran

### 4.1 Persona Utama

**Calon pengusaha/UMKM kafe-restoran** **\[K\]**

- Konteks: sedang menimbang beberapa wilayah kandidat sebelum survei lapangan.
- Kebutuhan: memahami perbedaan antarwilayah, melihat pesaing (jika data layak), mengetahui faktor pendukung/pembatas, memahami keterbatasan data, menyimpan hasil.
- Literasi data: menengah-rendah; membutuhkan bahasa sederhana.

### 4.2 Pengguna Sekunder

Peneliti/mahasiswa, business development, konsultan bisnis, perusahaan yang berekspansi, dan pengguna umum. Arah pengembangan, bukan prioritas optimasi MVP.

### 4.3 User Story Utama

| ID | Sebagai | Saya ingin | Agar |
| --- | --- | --- | --- |
| US-01 | Calon pengusaha | memilih beberapa wilayah dan membandingkannya | tahu wilayah mana yang layak disurvei |
| US-02 | Calon pengusaha | melihat sumber dan periode setiap angka | bisa mempercayai hasilnya |
| US-03 | Calon pengusaha | tahu alasan skor tidak muncul | tidak tertipu peringkat yang tidak valid |
| US-04 | Calon pengusaha | membaca penjelasan sederhana atas hasil | memahami tanpa keahlian statistik |
| US-05 | Calon pengusaha | menyimpan analisis, catatan, dan status | bisa menindaklanjuti nanti |
| US-06 | Calon pengusaha | mengekspor PDF/CSV | berbagi atau mengarsipkan hasil |
| US-07 | Peneliti | melihat metadata dan versi metode | dapat mereproduksi analisis |

## 5. Cakupan Produk

### 5.1 Dalam Cakupan MVP

| ID | Modul | Kebutuhan Tingkat Produk |
| --- | --- | --- |
| PR-01 | Dashboard & eksplorasi wilayah | Peta interaktif, pencarian/pemilihan wilayah, indikator ketersediaan data per wilayah |
| PR-02 | Analisis & perbandingan | Pilih beberapa wilayah, tampilkan indikator, validasi definisi/satuan/periode/tingkat geografis, mode terstandar dan eksploratif |
| PR-03 | Data quality & provenance | Tampilkan sumber, penerbit, periode referensi, satuan, kelengkapan; bedakan nol, hilang, tidak berlaku, kedaluwarsa, tidak valid |
| PR-04 | Penilaian potensi | Aturan deterministik dan berversi; skor/kategori hanya jika layak; faktor pendukung/pembatas; alasan bila tidak dapat dihitung |
| PR-05 | Penjelasan AI | Ringkasan dan interpretasi berbasis payload bukti; fallback jika AI tidak tersedia |
| PR-06 | Pelaporan | Dashboard, PDF, CSV; ringkasan umum + bagian teknis |
| PR-07 | Pengelolaan prospek sederhana | Simpan hasil, catatan, ubah status, buka kembali |

### 5.2 Di Luar Cakupan MVP (Ditunda)

- CRM lengkap dan pipeline penjualan.
- Kolaborasi tim, organisasi, SSO, integrasi enterprise.
- Integrasi data berbayar; langganan dan pembayaran.
- Analisis nasional dengan cakupan seragam.
- Prediksi omzet, keuntungan, harga sewa, atau lalu lintas pengunjung.
- Kustomisasi bobot skor oleh pengguna.
- Otomatisasi yang mengambil tindakan eksternal.

## 6. Skenario Utama

**Membandingkan wilayah untuk keputusan investasi/ekspansi kafe-restoran.**

1. Pengguna membuka GeoBiz Radar dan memilih skenario kafe/restoran.
2. Memilih tingkat geografis dan beberapa wilayah.
3. Sistem menampilkan indikator dan ketersediaan data.
4. Sistem memeriksa keterbandingan wilayah dan indikator.
5. Sistem menampilkan peta, tabel perbandingan, sumber, dan periode.
6. Sistem menghitung indikator dan memeriksa kelayakan penilaian.
7. Jika layak: tampil skor/kategori beserta metode; jika tidak: tampil alasan dan data yang tetap dapat dieksplorasi.
8. Sistem menyajikan penjelasan hasil dan keterbatasan.
9. Pengguna menyimpan analisis, menambah catatan, mengubah status.
10. Pengguna mengekspor PDF/CSV.

**Aturan keras:** bila data tidak memadai, sistem tidak boleh menampilkan skor/peringkat seolah valid.

## 7. Indikator Analisis (Kandidat)

| Kelompok | Contoh | Catatan | Status |
| --- | --- | --- | --- |
| Demografi | Jumlah dan kepadatan penduduk | Tidak otomatis menunjukkan daya beli | \[T\] |
| Kompetisi bisnis | Jumlah/persebaran kafe-restoran | Bergantung cakupan dan kebaruan sumber; jumlah tinggi bisa berarti persaingan ketat sekaligus permintaan terkonsentrasi | \[T\] |
| Aksesibilitas & fasilitas | Jalan, transportasi, fasilitas publik | Perlu data spasial konsisten | \[T\] |
| Sosial-ekonomi | PDRB, IPM, konsumsi makanan-minuman jadi | Pelengkap, bukan prediksi omzet | \[T\] |

Indikator final ditetapkan setelah audit berkas sumber, kualitas, periode, hak penggunaan, dan konsistensi antarwilayah.

## 8. Kebijakan Sumber Data

Pendekatan **official-first** **\[K\]**:

1. Sumber pemerintah/otoritas publik diprioritaskan.
2. Sumber publik tambahan hanya bila penerbit, metodologi, hak penggunaan, atribusi, kebaruan, dan kualitas dapat diverifikasi.
3. Sumber anonim/tidak terverifikasi tidak dipakai untuk analisis terstandar.
4. Audit dilakukan pada tingkat berkas/respons data, bukan hanya metadata katalog.
5. Bedakan periode referensi, tanggal publikasi, dan tanggal unduh.
6. Setiap indikator punya aturan kesegaran sendiri.
7. Cakupan tidak lengkap harus ditampilkan eksplisit.
8. Hak publikasi ulang/redistribusi diperiksa sebelum rilis publik.

### 8.1 Kandidat Sumber Awal (status: kandidat, belum diterima)

| ID | Sumber | Cakupan yang diketahui | Status |
| --- | --- | --- | --- |
| DS-01 | Jumlah usaha restoran, rumah makan, kafe di Jawa Barat (Satu Data Indonesia) | Kabupaten/kota, 2013–2023 | Prioritas audit |
| DS-02 | Jumlah kafe per kabupaten/kota Jawa Barat | 2014–2021 | Verifikasi URL/isi/definisi |
| DS-03 | Tenaga kerja kafe per jenis kelamin dan kab/kota | 2014–2021 | Pelengkap; kemungkinan terlalu lama |
| DS-04 | Daftar rumah makan/restoran/kafe Kota Bandung (nama, alamat, koordinat, tahun) | Metadata menyebut 2020–2022; ada perbedaan metadata antarkatalog | Audit kualitas dan kemutakhiran |
| DS-05 | BPS — Statistik Penyediaan Makanan Minuman 2024 | Provinsi dan kelompok KBLI | Konteks industri, bukan data lokasi |
| DS-06 | BPS Jawa Barat — tabel jumlah rumah makan/restoran/kafe | Kab/kota | Periksa periode dan kesesuaian dengan DS-01 |

Sumber pendukung wilayah: publikasi "Dalam Angka" BPS (Kota Bandung, Kota Cimahi, Kab. Bandung, Kab. Bandung Barat, Kab. Sumedang), PDRB, IPM, jumlah dan laju pertumbuhan penduduk, WebAPI BPS, Open Data Jawa Barat, Open Data Kota Bandung, dan InaRISK BNPB (risiko bencana).

### 8.2 Cakupan Wilayah Audit Awal

Usulan **\[R\]**: Kota Bandung, Kota Cimahi, Kabupaten Bandung, Kabupaten Bandung Barat, Kabupaten Sumedang. Ini cakupan audit, bukan jaminan seluruhnya masuk MVP.

## 9. Aturan Analisis dan Penilaian

Empat tahap: **(1) Data eligibility → (2) Indicator calculation → (3) Evaluation → (4) Explanation.**

Prinsip wajib:

- Tidak ada skor tanpa definisi dan metode terdokumentasi.
- Peringkat hanya jika memenuhi syarat keterbandingan.
- Data hilang bukan nol dan bukan otomatis buruk.
- Kelengkapan dihitung dengan definisi eksplisit.
- Versi metode dan versi dataset dicatat dalam hasil.
- AI tidak menghitung skor dan tidak mengarang nilai.
- Skor adalah alat penyaringan awal.
- Metode awal berupa aturan transparan; pembobotan dipertimbangkan setelah indikator tervalidasi.

## 10. Kebutuhan Produk Lintas Modul

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| PR-08 | Bahasa utama antarmuka: Indonesia | Must |
| PR-09 | Data contoh/sintetis wajib berlabel "DEMO" | Must |
| PR-10 | Status UI: loading, kosong, galat, data tidak memadai | Must |
| PR-11 | Sumber dan keterbatasan tampil dekat hasil | Must |
| PR-12 | Peta dan tabel berdampingan | Should |
| PR-13 | Ringkasan umum dan detail teknis | Should |
| PR-14 | Pengembangan lokal tanpa layanan berbayar | Must |
| PR-15 | Kegagalan AI tidak menggagalkan analisis inti | Must |
| PR-16 | Hasil kanonis tunggal dipakai dashboard, PDF, CSV | Must |

## 11. Kebutuhan Nonfungsional Tingkat Produk

| Aspek | Kebutuhan |
| --- | --- |
| Traceability | Hasil dapat ditelusuri ke sumber dan metode |
| Reproducibility | Data dan metode sama menghasilkan hasil sama |
| Security | Akses data tersimpan diperiksa di server |
| Privacy | Data pribadi diminimalkan |
| Reliability | Kegagalan AI tidak mematikan fitur inti |
| Maintainability | Logika domain terpisah dari UI dan infrastruktur |
| Data integrity | Status nilai konsisten sampai ekspor |
| Cost control | Layanan berbayar bukan prasyarat dev lokal |
| Auditability | Versi data, metode, dan hasil validasi dapat diperiksa |

Angka target spesifik (latensi, ketersediaan, ukuran data) ditetapkan di SRS.

## 12. Arah Teknis (Rekomendasi, Belum Final)

- Next.js + TypeScript (aplikasi web). **\[R\]**
- MapLibre GL JS (peta). **\[R\]**
- PostgreSQL + PostGIS (penyimpanan dan operasi spasial). **\[R\]**
- Lapisan adapter sumber data; modul analisis/skoring terpisah dari UI. **\[R\]**
- Adapter penyedia AI yang opsional. **\[R\]**
- Pengujian unit, integrasi, dan end-to-end. **\[R\]**

Lisensi dan ketentuan penyedia tile peta, hosting, AI, dan sumber data diperiksa terpisah. Detail dibahas di dokumen arsitektur (SDD).

## 13. Model Penggunaan dan Monetisasi (Arah Jangka Panjang)

Freemium dengan tiga kelompok konseptual: **Free/Explore**, **UMKM/Business**, **Enterprise/Intelligence**. Pembagian fitur 40%/60%/100% yang pernah dibahas bersifat konseptual, bukan persyaratan implementasi. MVP tidak membangun billing atau pembatasan paket; arsitektur hanya menyiapkan ruang untuk entitlement.

## 14. Asumsi, Dependensi, dan Kendala

**Asumsi**

- A1: Minimal satu dataset kabupaten/kota dapat lolos audit untuk perbandingan.
- A2: Pengguna bersedia menerima "data tidak memadai" daripada skor yang tidak valid.
- A3: Sumber terbuka dapat digunakan sesuai ketentuan lisensinya.

**Dependensi**

- Hasil audit DS-01 dan DS-04 (berkas asli, data dictionary, laporan kualitas).
- Ketersediaan basemap yang ketentuannya sesuai.
- Ketersediaan provider AI tanpa biaya (opsional).

**Kendala**

- Rp0 untuk layanan/API berbayar selama pengembangan awal **\[K\]**.
- Fitur yang butuh data/layanan berbayar dirancang sebagai tambahan masa depan.

## 15. Risiko dan Mitigasi

| ID | Risiko | Dampak | Mitigasi |
| --- | --- | --- | --- |
| R1 | Data lokasi usaha tidak lengkap | Peta pesaing menyesatkan | Batasi cakupan, tampilkan keterbatasan |
| R2 | Periode data berbeda | Perbandingan tidak adil | Aturan keterbandingan; tahan peringkat |
| R3 | Data terlalu lama | Kesimpulan usang | Aturan kesegaran per indikator |
| R4 | Skor tampak ilmiah tetapi tidak tervalidasi | Kepercayaan semu | Metode transparan dan berversi |
| R5 | AI mengklaim hal tak berdasar | Misinformasi | Batasi AI pada payload bukti terstruktur |
| R6 | Lisensi data tidak jelas | Hambatan hukum saat rilis | Audit hak penggunaan |
| R7 | Cakupan melebar menjadi CRM | Jadwal molor | Batasi pada simpan, catatan, status |
| R8 | Batasan layanan gratis | Hambatan deploy | Adapter dan validasi hosting lebih awal |

## 16. Rencana Rilis

| Fase | Fokus | Keluaran |
| --- | --- | --- |
| 0 | Dokumentasi dan audit data | Paket dokumen, data dictionary, laporan kualitas DS-01/DS-04 |
| 1 | Fondasi aplikasi | Struktur proyek, peta, pemilihan wilayah, model metadata (data demo berlabel) |
| 2 | Analisis end-to-end | Indikator, kelayakan, skor bersyarat, penjelasan |
| 3 | Pelaporan dan prospek | PDF/CSV, simpan analisis, catatan, status |
| 4 | Pengerasan | Pengujian, dokumentasi instalasi, demo |

Fase 1 dan audit data (Fase 0) berjalan paralel.

## 17. Kriteria Selesai MVP

1. Satu skenario end-to-end berjalan dengan data nyata yang telah diaudit.
2. Wilayah yang dibandingkan memiliki tingkat data dan definisi yang sesuai.
3. Sumber, periode, satuan, dan kualitas data terlihat.
4. Skor/peringkat muncul hanya saat kelayakan terpenuhi.
5. Dashboard, PDF, CSV memakai hasil kanonis yang sama.
6. Analisis dapat disimpan sebagai prospek dengan catatan dan status.
7. Pengujian akses dan perhitungan utama lulus.
8. Dokumentasi instalasi dan konfigurasi lokal tersedia.

Jika validasi data belum selesai, UI boleh dikembangkan dengan data sintetis berlabel DEMO, tetapi tidak boleh diklaim sebagai analisis tervalidasi.

## 18. Keputusan Terbuka \[T\]

| ID | Keputusan | Dibahas di |
| --- | --- | --- |
| OQ-01 | Tingkat geografis awal yang didukung data | Data Source Audit |
| OQ-02 | Dataset yang lolos audit berkas dan hak penggunaan | Data Source Audit |
| OQ-03 | Indikator wajib dan ambang kelengkapan skor | SRS / Data Dictionary |
| OQ-04 | Metode dan kategori skor awal | SRS |
| OQ-05 | Autentikasi dan penyimpanan pengguna pada demo pertama | SDD |
| OQ-06 | Penyedia basemap sesuai ketentuan | SDD |
| OQ-07 | Library pembuatan PDF | SDD |
| OQ-08 | Target hosting setelah tahap lokal | SDD |
| OQ-09 | Provider AI tanpa biaya pada tahap awal | SDD |

Perubahan metode skor atau sumber data wajib memperbarui versi metode, pengujian, dan dokumentasi terkait.

## 19. Glosarium

| Istilah | Arti |
| --- | --- |
| WebGIS | Sistem informasi geografis berbasis web |
| BI | Business Intelligence |
| Provenance | Jejak asal-usul data (penerbit, periode, versi) |
| Keterbandingan | Syarat definisi, satuan, periode, dan tingkat geografis cukup sama untuk dibandingkan |
| Hasil kanonis | Satu hasil analisis terhitung yang menjadi sumber tunggal dashboard, PDF, dan CSV |
| KBLI | Klasifikasi Baku Lapangan Usaha Indonesia |
| Data eligibility | Pemeriksaan kelayakan data sebelum dihitung |

## 20. Matriks Ketertelusuran ke Dokumen Berikutnya

| Bagian PRD | Diturunkan ke |
| --- | --- |
| PR-01 s.d. PR-07 | SRS: FR bernomor dan aturan validasi |
| Bagian 9 | SRS + Data Dictionary: aturan skoring dan kelayakan |
| Bagian 8 dan 14 | Data Source Audit dan Data Governance |
| Bagian 11 dan 12 | SDD: arsitektur dan keputusan teknologi |
| Bagian 6 dan 17 | UX Flow, Acceptance Criteria, Test Plan |
| Bagian 16 | Backlog dan Roadmap |
| Bagian 15 dan 18 | Decision Log dan Risk Register |

## 21. Riwayat Revisi

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 0.1 | 20 Okt 2026 | Draft awal dari percakapan discovery |
| 0.2 | 20 Okt 2026 | Penambahan ID requirement, user story, kriteria keberhasilan terukur, asumsi/dependensi, rencana rilis, glosarium, dan matriks ketertelusuran |
