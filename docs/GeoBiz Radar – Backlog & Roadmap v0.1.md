# GeoBiz Radar — Backlog & Roadmap

**Versi:** 0.1 **Tanggal:** 20 Oktober 2026 **Status:** Draft untuk ditinjau **Rujukan:** PRD v0.2, SRS v0.1, SDD v0.1, Data Dictionary v0.1, UX Flow & AC v0.1, Test Plan v0.1 **Dokumen berikutnya:** Decision Log & Risk Register (sesi 8)

## 0. Konvensi

- **\[K\]** terkonfirmasi, **\[R\]** rekomendasi, **\[T\]** terbuka.
- ID: **EP-xx** epik, **BL-xxx** item backlog, **M-x** milestone, **G-x** gerbang keputusan (gate).
- **Prioritas:** M (Must, wajib MVP), S (Should), C (Could, setelah MVP bila ada kapasitas).
- **Ukuran relatif:** S (kecil, sekitar setengah hari sampai 1 hari), M (1–3 hari), L (3–5 hari), XL (lebih dari 5 hari; wajib dipecah sebelum dikerjakan). Ukuran adalah estimasi kasar untuk membandingkan item, **bukan janji jadwal**.
- Dokumen ini tidak menetapkan tanggal kalender karena ukuran tim dan kapasitas belum diketahui **\[T: OQ-21\]**. Urutan dan ketergantungan bersifat mengikat; durasi akan dikalibrasi dari kecepatan nyata (velocity) setelah dua iterasi pertama.
- Setiap item merujuk requirement (FR/NFR/BR) dan memiliki kriteria penerimaan pada dokumen UX/SRS serta kasus uji pada Test Plan.

## 1. Pendekatan Pengembangan

| Aspek | Keputusan **\[R\]** |
| --- | --- |
| Cara kerja | Iteratif dengan iterasi tetap (disarankan 1–2 minggu); setiap iterasi menghasilkan peningkatan yang dapat didemonstrasikan |
| Urutan | **Vertical slice lebih dulu**: satu alur end-to-end tipis (data demo → analisis → hasil → ekspor) sebelum melebar |
| Paralelisme | Audit data (Jalur A) berjalan paralel dengan pembangunan fondasi aplikasi (Jalur B) sesuai PRD bagian 16 |
| Gerbang | Fitur yang bergantung data nyata atau metode skor dikunci oleh gerbang keputusan (bagian 4) |
| Data awal | Data demo berlabel (TD-13) agar UI dan alur dapat dikembangkan tanpa menunggu audit |
| Kualitas | Uji ditulis bersama fitur; item tidak selesai bila belum memenuhi Definition of Done (bagian 3) |
| Cakupan | Perubahan cakupan masuk lewat backlog dan Decision Log; MVP tidak diperluas menjadi CRM penuh (R7 di PRD) |

## 2. Roadmap

### 2.1 Fase dan Milestone

| Fase | Fokus | Epik | Milestone dan keluaran | Syarat lanjut |
| --- | --- | --- | --- | --- |
| **0** Fondasi dokumen dan audit | Dokumen, audit DS-01 dan DS-04, keputusan teknis awal | EP-01, EP-00 (sebagian) | **M-0** Paket dokumen v0.1 lengkap; laporan audit awal DS-01/DS-04 | Dokumen ditinjau; keputusan teknis dasar (Decision Log) |
| **1** Fondasi aplikasi | Struktur proyek, DB, wilayah, peta, model metadata, vertical slice dengan data demo | EP-00, EP-02, EP-06, bagian EP-04 | **M-1** Peta menampilkan wilayah dari DB; satu analisis tipis dengan data demo berlabel; CI berjalan | Uji P0 domain dasar lulus |
| **2** Analisis end-to-end | Pipeline impor, domain lengkap, API analisis, UI perbandingan, provenance | EP-03, EP-04, EP-05, EP-07, EP-08 | **M-2** Perbandingan wilayah dengan eligibility dan alasan, data teraudit atau demo berlabel | **G-1** data lolos audit untuk minimal tiga wilayah sebanding **atau** keputusan memakai demo |
| **3** Skor dan penjelasan | Metode skor berversi, AI/templat, ekspor | EP-09, EP-10, EP-11 | **M-3** Skor bersyarat; PDF/CSV rekonsiliasi lulus | **G-2** metode skor disetujui (Lampiran B SRS) |
| **4** Prospek dan pengerasan | Auth, prospek, keamanan, aksesibilitas, kinerja, dokumentasi | EP-12, EP-13, EP-14 | **M-4** Siap demo MVP (kriteria keluar EX-01 s.d. EX-10 Test Plan) | Uji kegunaan awal selesai |

### 2.2 Tampilan Garis Waktu Relatif

Urutan relatif (tanpa tanggal); jalur A dan B berjalan bersamaan pada awal.

| Tahap | Jalur A: Data dan Metode | Jalur B: Aplikasi |
| --- | --- | --- |
| T1 | Audit DS-01, DS-04, geometri (EP-01) | Setup proyek, CI, DB, migrasi (EP-00, EP-02) |
| T2 | Data dictionary sumber, laporan kualitas | Wilayah + peta, vertical slice demo (EP-06, EP-04 dasar) |
| T3 | **G-1** keputusan sumber dan level geografis | Pipeline impor, domain lengkap, API analisis (EP-03, EP-04, EP-05) |
| T4 | Indikator wajib dan ambang (OQ-03, OQ-14) | UI perbandingan, provenance (EP-07, EP-08) |
| T5 | **G-2** metode skor berversi | Skor, penjelasan, ekspor (EP-09, EP-10, EP-11) |
| T6 | Uji data nyata, kewajaran hasil | Auth, prospek, pengerasan, dokumentasi (EP-12, EP-13, EP-14) |

### 2.3 Jalur Kritis

1. **Audit DS-01 dan geometri wilayah** (BL-001, BL-004) → menentukan level geografis (OQ-01) → menentukan skema indikator.
2. **Domain engine** (EP-04) → API analisis (EP-05) → UI hasil (EP-07) → ekspor (EP-11).
3. **Persetujuan metode skor** (G-2) → implementasi skor (EP-09) → golden file (TC-DOM-032) → kriteria keluar.

Item di luar jalur kritis (mis. aksesibilitas lanjutan, polish UI) dapat digeser tanpa menahan milestone.

## 3. Definition of Ready dan Definition of Done

### 3.1 Definition of Ready (item siap dikerjakan)

| ID | Syarat |
| --- | --- |
| DoR-1 | Merujuk requirement (FR/NFR/BR) dan kriteria penerimaan |
| DoR-2 | Ukuran S/M/L (bukan XL) dan ketergantungan diketahui |
| DoR-3 | Data atau fixture yang dibutuhkan tersedia, atau item dipecah agar tidak bergantung gerbang yang belum lewat |
| DoR-4 | Keputusan terbuka yang memengaruhi item sudah diputuskan atau item dirancang aman terhadap perubahan |

### 3.2 Definition of Done (item selesai)

| ID | Syarat |
| --- | --- |
| DoD-1 | Kriteria penerimaan terkait lulus (otomatis bila memungkinkan) |
| DoD-2 | Uji unit/integrasi sesuai Test Plan ditulis dan lulus di CI; uji negatif disertakan untuk logika kelayakan |
| DoD-3 | Tidak melanggar aturan batas modul (domain bebas dependensi framework) |
| DoD-4 | Input divalidasi (Zod) dan otorisasi diperiksa di server bila relevan |
| DoD-5 | Status UI (loading, kosong, galat, tidak memadai) ditangani untuk tampilan data |
| DoD-6 | Teks pengguna berbahasa Indonesia; label DEMO bila memakai data demo |
| DoD-7 | Dokumentasi terkait (kamus data, API Contract, catatan keputusan) diperbarui |
| DoD-8 | Tinjauan sejawat selesai (atau tinjauan mandiri tercatat bila tim satu orang) |
| DoD-9 | Perubahan metode skor menaikkan versi metode dan memperbarui golden file dengan persetujuan pemilik produk |

## 4. Gerbang Keputusan

| ID | Gerbang | Pertanyaan | Bukti | Jika tidak lolos |
| --- | --- | --- | --- | --- |
| **G-0** | Keputusan teknis dasar | Stack, ORM, auth, hosting lokal dikonfirmasi? | Decision Log (OQ-05 s.d. OQ-09, OQ-11) | Gunakan rekomendasi SDD sebagai default dan lanjut |
| **G-1** | Kelayakan data | Minimal 3 wilayah sebanding dengan dataset DITERIMA/BERSYARAT? Level geografis terpilih? | Laporan audit DS-01/DS-04, geometri berlisensi jelas | Lanjut dengan data demo berlabel; perbandingan nyata ditunda; kaji sumber alternatif |
| **G-2** | Metode skor | Indikator wajib, arah, normalisasi, kategori, ambang disetujui dan terdokumentasi? | Lampiran B SRS terisi, persetujuan pemilik produk | Rilis tanpa skor: mode terstandar dan eksploratif tanpa peringkat (tetap sah menurut PRD) |
| **G-3** | Kesiapan demo | Kriteria keluar Test Plan terpenuhi? | Laporan uji | Tahan demo; perbaiki cacat Kritis/Tinggi |
| **G-4** | Kesiapan rilis publik | Lisensi data, privasi, keamanan lanjutan, hosting? | Audit lisensi, uji penetrasi **\[T: OQ-23\]**, keputusan OQ-08 | Tetap lokal/privat |

Penting: kegagalan G-1 atau G-2 **tidak menggagalkan MVP**; PRD menetapkan bahwa tanpa kelayakan data sistem harus menolak skor dan tetap mendukung eksplorasi.

## 5. Katalog Epik

| ID | Epik | Tujuan | Fase | Prior. |
| --- | --- | --- | --- | --- |
| EP-00 | Fondasi proyek dan CI | Repositori, monorepo, konfigurasi, Docker Compose, CI, aturan batas modul | 0–1 | M |
| EP-01 | Audit data dan sumber | Mengunduh dan memeriksa DS-01, DS-04, geometri; laporan kualitas; keputusan level dan indikator | 0–2 | M |
| EP-02 | Lapisan data dan wilayah | Skema DB, migrasi, wilayah, geometri, pemetaan kode, repositori | 1 | M |
| EP-03 | Pipeline impor | CLI impor, validasi, laporan kualitas, audit dataset | 2 | M |
| EP-04 | Mesin domain | Keterbandingan, eligibility, indikator, faktor, kode alasan | 1–2 | M |
| EP-05 | API analisis | Endpoint, validasi, penyimpanan Analysis immutable, galat | 2 | M |
| EP-06 | Peta dan eksplorasi | Peta MapLibre, pencarian, pemilihan, ketersediaan data | 1 | M |
| EP-07 | UI analisis dan perbandingan | Penyiapan, tabel, banner kelayakan, mode terstandar/eksploratif | 2 | M |
| EP-08 | Provenance dan kualitas data (UI) | ValueCell, status nilai, panel sumber, katalog data | 2 | M |
| EP-09 | Skor potensi | Metode berversi, skor, faktor, penafian | 3 | M (gated G-2) |
| EP-10 | Penjelasan AI | Payload bukti, adapter, validator, fallback | 3 | M |
| EP-11 | Pelaporan | CSV, PDF, rekonsiliasi, lisensi ekspor | 3 | M |
| EP-12 | Akun dan prospek | Auth, simpan, catatan, status, snapshot | 4 | M |
| EP-13 | Pengerasan non-fungsional | Keamanan, aksesibilitas, kinerja, kompatibilitas | 4 | M |
| EP-14 | Dokumentasi dan kesiapan demo | Panduan pasang, metode, penafian, uji kegunaan, data demo | 4 | M |

## 6. Backlog Terperinci

Kolom **Dep** menunjukkan ketergantungan. Ukuran bersifat relatif. Item bertanda **\[T\]** menunggu keputusan atau gerbang.

### EP-00 Fondasi Proyek dan CI

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-001 | Inisialisasi monorepo (`apps/web`, `packages/*`, `tools/ingestion`), pengelola paket, TypeScript, lint | M | M | G-0 | SDD 14 |
| BL-002 | Docker Compose: aplikasi + PostgreSQL/PostGIS, skrip pengaturan awal | M | M | BL-001 | NFR-M03, NFR-C02 |
| BL-003 | Pipeline CI tahap 1–4 (statik, unit, integrasi kontainer, kontrak) | M | M | BL-001 | Test Plan 8 |
| BL-004 | Aturan batas modul (domain tanpa dependensi) dan cek otomatis | M | S | BL-001 | NFR-M01 |
| BL-005 | Validasi konfigurasi lingkungan saat startup (`packages/config`) | M | S | BL-001 | SDD 13 |
| BL-006 | Log terstruktur dengan `requestId` | S | S | BL-001 | SDD 16 |
| BL-007 | Pemindaian rahasia dan audit ketergantungan di CI | M | S | BL-003 | NFR-S04 |

### EP-01 Audit Data dan Sumber (Jalur A)

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-010 | Unduh berkas DS-01; catat URL, tanggal akses, checksum; baca definisi dan kolom | M | M | — | DD 6.2 |
| BL-011 | Verifikasi DS-02, DS-03, DS-06; bandingkan silang dengan DS-01 (periode, definisi, selisih) | M | M | BL-010 | DD 6.2 no.8 |
| BL-012 | Audit DS-04: kolom, periode (diskrepansi metadata), duplikasi, koordinat, cakupan | M | L | — | OQ-02 |
| BL-013 | Tetapkan sumber dan lisensi geometri batas wilayah (DS-10) | M | M | — | OQ-10, LG-05 |
| BL-014 | Periksa lisensi, atribusi, hak redistribusi tiap dataset kandidat | M | M | BL-010, BL-012, BL-013 | LG-01 |
| BL-015 | Verifikasi dataset demografi/ekonomi (DS-07 s.d. DS-09): periode, definisi, level | M | L | — | OQ-03 |
| BL-016 | Susun laporan kualitas per dataset dan keputusan awal status audit | M | M | BL-010..BL-015 | DD 6.2 |
| BL-017 | Tetapkan level geografis awal, indikator wajib, batas kesegaran, toleransi periode | M | M | BL-016 | OQ-01, OQ-03, OQ-14 |
| BL-018 | Evaluasi sumber alternatif/tambahan untuk aksesibilitas dan kompetisi lintas wilayah **\[T\]** | S | L | BL-016 | PRD 7 |
| BL-019 | Tabel pemetaan kode wilayah antar sumber (BPS vs Kemendagri) | M | M | BL-013, BL-015 | OQ-13 |

Keluaran: **G-1**.

### EP-02 Lapisan Data dan Wilayah

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-020 | Skema DB inti: `regions`, `datasets`, `dataset_versions`, `dataset_audits`, `indicator_definitions`, `indicator_values` + CHECK | M | L | BL-002 | DD 3 |
| BL-021 | Skema hasil: `analyses`, `analysis_regions`, `analysis_indicators`, `explanations`; pembatasan immutable | M | M | BL-020 | BR-13 |
| BL-022 | Migrasi berversi dan uji pasang bersih | M | S | BL-020 | NFR-M03 |
| BL-023 | Muat geometri wilayah, simplifikasi berjenjang, indeks GiST | M | L | BL-013, BL-020 | NFR-P04 |
| BL-024 | Repositori data (`data-access`): wilayah, nilai indikator, dataset, kueri spasial berparameter | M | L | BL-020 | ADR-14 |
| BL-025 | `region_code_map` dan resolusi kode | M | M | BL-019, BL-020 | FR-I05 |
| BL-026 | Skema `business_points` dan validasi koordinat dasar | S | M | BL-020, BL-012 | FR-A06 |
| BL-027 | Fixture dan pembangkit data demo deterministik (TD-01 s.d. TD-08, TD-13) | M | L | BL-020 | DM-05 |
| BL-028 | Skema pengguna, sesi, prospek, catatan | M | M | BL-020 | FR-G, FR-H |
| BL-029 | Tabel `audit_log`, `ingestion_runs`, `quality_reports` | M | S | BL-020 | FR-I |

### EP-03 Pipeline Impor

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-030 | Kerangka CLI impor dan antarmuka `SourceAdapter` | M | M | BL-024 | FR-I01 |
| BL-031 | Impor idempoten berbasis checksum dan transaksi atomik | M | M | BL-030 | FR-I06, NFR-R02 |
| BL-032 | Validator skema/satuan/rentang/periode (VR-01 s.d. VR-07) | M | M | BL-030 | DD 5.1 |
| BL-033 | Pemetaan penanda `-`, `...`, `n.a`, kosong ke status nilai | M | M | BL-032 | DD 5.3 |
| BL-034 | Adapter DS-01 **\[T: setelah BL-010\]** | M | M | BL-031, BL-016 | DS-01 |
| BL-035 | Adapter DS-04 dan validasi spasial (VR-11 s.d. VR-14) **\[T\]** | S | L | BL-031, BL-012 | DS-04 |
| BL-036 | Adapter statistik demografi/ekonomi (DS-07 s.d. DS-09) **\[T\]** | M | L | BL-031, BL-017 | OQ-03 |
| BL-037 | Laporan kualitas otomatis (jumlah baris, null, duplikat, invalid, cakupan) | M | M | BL-032 | FR-I02 |
| BL-038 | Perintah penetapan status audit dan audit log | M | S | BL-029, BL-030 | FR-I03, FR-I07 |
| BL-039 | Uji TS-05 (TC-ING-001 s.d. TC-ING-014) | M | M | BL-031..BL-038 | Test Plan |

### EP-04 Mesin Domain (`packages/domain`)

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-040 | Tipe inti: status nilai, hasil eligibility, kode alasan | M | S | BL-001 | SDD 5.1 |
| BL-041 | `checkComparability` (BR-01 s.d. BR-05) + uji TC-DOM-001..006 | M | M | BL-040 | FR-B05 |
| BL-042 | `checkScoreEligibility` (BR-07, BR-09, BR-12) + uji TC-DOM-010..019 | M | L | BL-041 | FR-D02 |
| BL-043 | `computeIndicators` (kepadatan, per 10.000 penduduk, dll.) + penanganan pembagian nol | M | M | BL-040 | FR-D01 |
| BL-044 | Penanganan MISSING vs ZERO (TC-DOM-020..023) | M | S | BL-043 | FR-D07 |
| BL-045 | `buildFactors` berbasis aturan (placeholder sampai metode) | S | M | BL-043 | FR-D06 |
| BL-046 | Uji reproduksibilitas dan properti (TC-DOM-050..054) | M | M | BL-041..BL-044 | NFR-A01 |
| BL-047 | Registri metode (`ScoringMethod`) dan validasi skema parameter | M | M | BL-040 | SDD 5.4 |

### EP-05 API Analisis

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-050 | Skema kontrak Zod bersama (`packages/contracts`) dan format galat tunggal | M | M | BL-001 | SDD 9 |
| BL-051 | `GET /regions`, `/regions/geometry`, `/availability`, `/scenarios`, `/datasets` | M | L | BL-024, BL-050 | FR-A |
| BL-052 | `POST /analyses`: memuat data, memanggil engine, menyimpan Analysis immutable | M | L | BL-021, BL-042, BL-024 | FR-D05, BR-13 |
| BL-053 | `GET /analyses/{id}` dan aturan akses (pemilik/sesi) | M | M | BL-052 | NFR-S02 |
| BL-054 | Pemetaan kode galat ERR-1xx s.d. ERR-7xx ke respons berbahasa Indonesia | M | M | BL-050 | SRS 8 |
| BL-055 | Uji TS-06 (TC-API-001 s.d. 008) | M | M | BL-052..BL-054 | Test Plan |

### EP-06 Peta dan Eksplorasi (UI)

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-060 | Kerangka aplikasi Next.js, navigasi, tata letak, `StateView` | M | M | BL-001 | CMP-12 |
| BL-061 | `RegionMap` MapLibre dengan batas wilayah, tanpa tile pihak ketiga | M | L | BL-051 | FR-A01, ADR-09 |
| BL-062 | Pencarian dan pemilihan wilayah (`RegionPicker`) | M | M | BL-051 | FR-A02, FR-A03 |
| BL-063 | Gaya wilayah bernilai/nol/tanpa data + legenda | M | M | BL-061 | FR-A05 |
| BL-064 | Lencana ketersediaan data per wilayah | M | M | BL-051 | FR-A04 |
| BL-065 | `DemoBanner` global dan label DEMO | M | S | BL-060 | FR-A07 |
| BL-066 | Lapisan titik usaha (gated oleh status dataset) | S | M | BL-035, BL-061 | FR-A06 |
| BL-067 | Alternatif tabel/daftar untuk peta | S | S | BL-062 | UX-A04 |
| BL-068 | Opsi basemap vektor self-hosted/penyedia berlisensi **\[T: OQ-06\]** | C | M | BL-061 | ADR-09 |

### EP-07 UI Analisis dan Perbandingan

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-070 | Layar Penyiapan Analisis (skenario, level, wilayah, validasi jumlah) | M | L | BL-062, BL-052 | SCR-03, FR-B01..B03 |
| BL-071 | `ComparisonTable` dengan sel `ValueCell` | M | L | BL-053, BL-080 | FR-B04 |
| BL-072 | `EligibilityBanner` dan teks alasan (microcopy 8.1) | M | M | BL-053 | FR-D04 |
| BL-073 | Mode terstandar vs eksploratif + daftar indikator dikeluarkan | M | M | BL-071 | FR-B06, FR-B08 |
| BL-074 | Sinkronisasi sorotan peta–tabel | S | M | BL-061, BL-071 | FR-B07 |
| BL-075 | Tata letak hasil (SCR-04) dengan faktor dan penafian | M | M | BL-071..BL-073 | SCR-04 |
| BL-076 | Uji E2E FLOW-01 dan FLOW-03 | M | M | BL-070..BL-075 | AC-B, AC-D |

### EP-08 Provenance dan Kualitas Data (UI)

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-080 | `StatusBadge` dan `ValueCell` (enam status, ikon + teks) | M | M | BL-060 | CMP-03, CMP-04 |
| BL-081 | `ProvenancePanel` (tiga tanggal terpisah, status audit, atribusi) | M | M | BL-051 | FR-C01, FR-C02, FR-C04 |
| BL-082 | Layar Sumber dan Kualitas Data (SCR-05) dengan kelengkapan per indikator | M | M | BL-081 | FR-C06 |
| BL-083 | Katalog Sumber Data publik (SCR-08) | S | M | BL-051 | SCR-08 |
| BL-084 | Penanda STALE dan peringatan kedaluwarsa | M | S | BL-080 | FR-C07 |
| BL-085 | `Glossary` tooltip | S | S | BL-060 | CMP-15 |

### EP-09 Skor Potensi (Gated G-2)

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-090 | Dokumen metode skor berversi (Lampiran B SRS): indikator, arah, normalisasi, nilai hilang, kategori, contoh hitung **\[T: G-2\]** | M | L | BL-017, G-1 | FR-D08 |
| BL-091 | Implementasi `evaluate` sesuai metode + peringkat dengan pemecah seri stabil | M | L | BL-090, BL-042 | FR-D08, BR-10 |
| BL-092 | Golden file skor dan uji TC-DOM-030..033 | M | M | BL-091 | TP-03 |
| BL-093 | `ScoreCard` dan penafian; tidak dirender saat bukan `SCORED` | M | M | BL-091, BL-075 | FR-D03, FR-D09 |
| BL-094 | `buildFactors` final (pendukung, pembatas, informasi belum tersedia) | M | M | BL-091 | FR-D06 |
| BL-095 | Halaman Metode dan Penafian (SCR-09) | M | S | BL-090 | SCR-09 |
| BL-096 | Uji kewajaran hasil bersama pemilik produk (TC-REAL-007) | M | S | BL-092 | PRD 9 |

### EP-10 Penjelasan AI

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-100 | Skema payload bukti dan pembentuk payload dari Analysis | M | M | BL-052 | FR-E01 |
| BL-101 | Antarmuka `ExplanationProvider` + `TemplateProvider` (default) | M | M | BL-100 | FR-E04, FR-E07 |
| BL-102 | Validator keluaran (angka, wilayah, kata terlarang) | M | L | BL-100 | FR-E03, FR-E06 |
| BL-103 | `LlmProvider` opsional + timeout/retry/abort **\[T: OQ-09\]** | S | M | BL-101, BL-102 | FR-E02, ADR-12 |
| BL-104 | Pembatasan laju endpoint penjelasan | S | S | BL-103 | NFR-S08 |
| BL-105 | `AiExplanation` UI: label, tab Umum/Teknis, penanda fallback | M | M | BL-101, BL-075 | FR-E05, FR-E08 |
| BL-106 | Uji TS-04 dengan provider palsu (TC-AI-001..011) | M | M | BL-101..BL-105 | Test Plan |

### EP-11 Pelaporan

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-110 | Ekspor CSV dari Analysis kanonis (UTF-8, metadata, atribusi, label DEMO) | M | M | BL-053 | FR-F02, FR-F04..F06 |
| BL-111 | Netralisasi injeksi rumus CSV | M | S | BL-110 | NFR-S05 |
| BL-112 | Ekspor PDF (`@react-pdf/renderer`) dengan ringkasan, tabel, skor/alasan, sumber, penafian | M | L | BL-053, BL-075 | FR-F01, ADR-10 |
| BL-113 | Pemeriksaan lisensi sebelum ekspor | M | S | BL-110 | FR-F07, ERR-401 |
| BL-114 | Uji rekonsiliasi dashboard = PDF = CSV | M | M | BL-110, BL-112 | FR-F03 |
| BL-115 | Penanganan galat PDF dengan tawaran CSV | M | S | BL-112 | ERR-501 |
| BL-116 | `ExportMenu` UI | M | S | BL-110, BL-112 | CMP-13 |

### EP-12 Akun dan Prospek

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-120 | Autentikasi (Auth.js) dengan sesi di Postgres **\[T: metode masuk, OQ-05\]** | M | L | BL-028 | FR-H01, FR-H02 |
| BL-121 | Layar masuk/daftar dan pengalihan balik ke hasil | M | M | BL-120 | FLOW-04, FLOW-06 |
| BL-122 | Simpan prospek (snapshot `analysis_id`) | M | M | BL-120, BL-053 | FR-G01, FR-G02 |
| BL-123 | Catatan prospek CRUD | M | M | BL-122 | FR-G03 |
| BL-124 | Status prospek (enumerasi) dan filter | M | S | BL-122 | FR-G04 |
| BL-125 | Daftar dan detail prospek (SCR-06, SCR-07) | M | M | BL-122 | SCR-06, SCR-07 |
| BL-126 | Banner data diperbarui dan analisis ulang | S | M | BL-125 | FR-G06 |
| BL-127 | Otorisasi pemilik pada semua endpoint prospek/analisis | M | M | BL-120 | NFR-S01, NFR-S02 |
| BL-128 | Pengaturan akun dan penghapusan akun menyeluruh | S | M | BL-120 | FR-H04 |
| BL-129 | Uji TS-08 dan TS-09 sebagian (TC-PRS, TC-SEC-001..003) | M | M | BL-122..BL-128 | Test Plan |

### EP-13 Pengerasan Non-Fungsional

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-130 | Uji keamanan TS-09 lengkap (SQLi, XSS, validasi, cookie, hash, log) | M | L | EP-12 | NFR-S |
| BL-131 | Header keamanan dan CORS non-lokal; pembatasan laju | S | M | BL-130 | NFR-S07, NFR-S08 |
| BL-132 | Pemindaian aksesibilitas (axe) + perbaikan layar utama; uji keyboard FLOW-01 | M | M | EP-07, EP-08 | UX-A |
| BL-133 | Ukur dan kalibrasi kinerja (peta, hitung, PDF) | M | M | EP-07, EP-11 | NFR-P |
| BL-134 | Optimalisasi geometri (simplifikasi, bbox, cache) | S | M | BL-133 | NFR-P04 |
| BL-135 | Kompatibilitas peramban utama pada alur P0 | S | M | BL-076 | NFR-C01 |
| BL-136 | Ketahanan: uji kegagalan basemap/AI/PDF | M | S | EP-10, EP-11 | NFR-R01 |
| BL-137 | Prosedur cadangan/pemulihan DB terdokumentasi | S | S | BL-022 | SDD 16 |

### EP-14 Dokumentasi dan Kesiapan Demo

| ID | Item | Prior. | Ukuran | Dep | Rujukan |
| --- | --- | --- | --- | --- | --- |
| BL-140 | Panduan pasang dan konfigurasi lokal; uji pasang bersih (TC-NF-021) | M | M | BL-002 | NFR-M03 |
| BL-141 | Dokumen API Contract final (sesi 9) | M | M | BL-050 | Dokumen 10 |
| BL-142 | Panduan operasional data (impor, audit, status) | M | M | BL-038 | FR-I |
| BL-143 | Uji kegunaan awal (UT-01..UT-06) dan laporan temuan | M | L | M-3 | NFR-U03 |
| BL-144 | Skenario demo dan naskah; label DEMO jelas jika data belum teraudit | M | S | M-3 | PRD 15 |
| BL-145 | Laporan kesiapan rilis terhadap EX-01..EX-10 | M | S | EP-13 | Test Plan 4.2 |
| BL-146 | Kajian hosting publik dan lisensi/ToS layanan (OQ-08, G-4) **\[T\]** | C | M | M-4 | PRD 16 |

## 7. Urutan Iterasi yang Disarankan **\[R\]**

Iterasi bersifat berurutan; isi dapat bergeser berdasarkan velocity. Setiap iterasi diakhiri demo kecil.

| Iterasi | Tujuan | Item utama | Keluaran yang dapat didemonstrasikan |
| --- | --- | --- | --- |
| **I-0** | Fondasi dan audit awal | BL-001..BL-005, BL-010..BL-013 | Repo + CI hijau; temuan awal DS-01 dan geometri |
| **I-1** | Vertical slice demo | BL-020..BL-024, BL-027, BL-040..BL-044, BL-060..BL-062 | Peta dari DB; domain dasar teruji; data demo berlabel |
| **I-2** | Analisis tipis end-to-end | BL-021, BL-050..BL-054, BL-070..BL-072, BL-080 | Pilih wilayah → Analysis → banner kelayakan + tabel (data demo) |
| **I-3** | Data nyata dan pipeline | BL-014..BL-019, BL-030..BL-034, BL-037..BL-039 | **G-1**; impor DS-01 dengan laporan kualitas |
| **I-4** | Perbandingan lengkap | BL-025, BL-036, BL-041..BL-043, BL-071..BL-076, BL-081..BL-084 | M-2: perbandingan terstandar/eksploratif dengan provenance |
| **I-5** | Skor dan penjelasan | BL-090..BL-096, BL-100..BL-102, BL-105 | **G-2**; skor bersyarat + templat penjelasan (M-3 awal) |
| **I-6** | Ekspor dan AI opsional | BL-110..BL-116, BL-103..BL-104, BL-106 | PDF/CSV rekonsiliasi; AI opsional dengan fallback (M-3) |
| **I-7** | Prospek dan akun | BL-120..BL-129 | Simpan, catatan, status, otorisasi |
| **I-8** | Pengerasan dan demo | BL-130..BL-137, BL-140..BL-145 | M-4: siap demo, laporan kesiapan |

Jika G-1 atau G-2 tertunda, I-3 dan I-5 diganti dengan pengerasan dan uji pada data demo (item dari EP-13 dan EP-14) tanpa menahan iterasi lain.

## 8. Ketergantungan Utama

| Item/gerbang | Menghalangi | Mitigasi |
| --- | --- | --- |
| BL-013 (sumber geometri) | BL-023, BL-061 (peta) | Gunakan geometri sementara berlabel DEMO untuk pengembangan UI |
| BL-017 (level, indikator wajib) | BL-036, BL-090 | Rancang skema agar tidak terkunci ke level tertentu; indikator sebagai data |
| G-1 | Analisis data nyata | Data demo berlabel; jangan klaim validitas |
| G-2 | EP-09 | MVP tetap sah tanpa skor (mode eksploratif/terstandar) |
| OQ-05 (auth) | EP-12 | Default Auth.js sesuai ADR-08 |
| OQ-09 (AI) | BL-103 | Default `AI_PROVIDER=none`; EP-10 tetap selesai dengan templat |
| OQ-06 (basemap) | BL-068 | Peta tanpa tile pihak ketiga sudah memenuhi MVP |

## 9. Pengelolaan Backlog

| Aspek | Aturan |
| --- | --- |
| Penambahan item | Wajib merujuk requirement atau keputusan; permintaan di luar cakupan dicatat sebagai usulan, bukan langsung masuk iterasi |
| Pemecahan | Item XL dipecah sebelum masuk iterasi; item gated dipecah menjadi bagian tak-gated dan gated |
| Prioritas | Ditinjau di awal iterasi oleh pemilik produk; urutan jalur kritis (bagian 2.3) dijaga |
| Perubahan metode/sumber data | Wajib memperbarui versi metode, uji, dokumen, dan Decision Log (PRD 18) |
| Tinjauan kemajuan | Per iterasi: item selesai vs rencana, velocity, risiko baru, status gerbang |
| Teknik | Hutang teknis dicatat sebagai item (label TD); dialokasikan kapasitas tetap **\[T: porsi ditetapkan setelah iterasi awal\]** |

## 10. Backlog Pasca-MVP (Ditunda) **\[K\]**

Sesuai PRD 5.2; tidak dikerjakan pada MVP:

| ID | Kandidat | Catatan |
| --- | --- | --- |
| PM-01 | CRM lengkap dan pipeline penjualan | Di luar cakupan |
| PM-02 | Kolaborasi tim, organisasi, SSO | Memerlukan model akses baru |
| PM-03 | Integrasi data berbayar | Memerlukan kajian lisensi dan biaya |
| PM-04 | Langganan dan pembayaran SaaS | Arsitektur disiapkan hanya untuk entitlement |
| PM-05 | Cakupan nasional | Bergantung keseragaman data |
| PM-06 | Prediksi omzet/laba/sewa/lalu lintas | Bukan klaim produk saat ini |
| PM-07 | Bobot skor kustom | Dipertimbangkan setelah metode tervalidasi |
| PM-08 | Aksi otomatis ke pihak eksternal | Ditunda |
| PM-09 | Ekspansi skenario usaha selain kafe/restoran | Setelah pola data dan metode terbukti |
| PM-10 | Aplikasi seluler | Setelah MVP web |

## 11. Risiko Jadwal dan Kapasitas

| ID | Risiko | Dampak | Mitigasi |
| --- | --- | --- | --- |
| SR-1 | Audit data memakan waktu lebih lama | G-1 tertunda | Jalur paralel; demo berlabel; ukur cakupan minimum |
| SR-2 | Kecepatan tim belum diketahui | Estimasi tidak akurat | Kalibrasi setelah dua iterasi; jangan mengikat tanggal lebih awal |
| SR-3 | Cakupan melebar (CRM, fitur tambahan) | Mundur | Aturan penambahan item (bagian 9), daftar pasca-MVP |
| SR-4 | Metode skor sulit disepakati | G-2 tertunda | Rilis tanpa skor tetap sah; iterasi metode kecil |
| SR-5 | Satu orang merangkap semua peran | Tinjauan lemah, kelelahan | Otomasi uji, DoD ketat, tinjauan mandiri tercatat |
| SR-6 | Item XL tersembunyi (PDF, peta, impor) | Iterasi tidak selesai | Pecah sebelum iterasi; spike teknis singkat bila perlu |
| SR-7 | Layanan gratis berubah | Hambatan hosting/AI | Adapter; default tanpa layanan eksternal |

## 12. Ketertelusuran

| Dokumen | Cakupan dalam backlog |
| --- | --- |
| PRD PR-01..PR-16 | EP-06 (PR-01), EP-07 (PR-02), EP-08 (PR-03), EP-09 (PR-04), EP-10 (PR-05), EP-11 (PR-06), EP-12 (PR-07), EP-13/14 (PR-08..PR-16) |
| PRD fase (bagian 16) | Roadmap bagian 2 |
| SRS FR-A..FR-I | EP-06, EP-07, EP-08, EP-09, EP-10, EP-11, EP-12, EP-03 |
| SRS NFR | EP-13, EP-00 |
| SDD ADR dan modul | EP-00, EP-02, EP-04, EP-05, EP-10, EP-11 |
| Data Dictionary | EP-01, EP-02, EP-03 |
| UX Flow | EP-06, EP-07, EP-08, EP-12 |
| Test Plan | DoD-2, BL-039, BL-046, BL-055, BL-076, BL-106, BL-114, BL-129, BL-130..BL-136, EX-01..EX-10 |

Setiap FR di SRS memiliki minimal satu item backlog; celah ditandai dan ditambahkan pada tinjauan backlog.

## 13. Keputusan Terbuka

| ID | Keputusan | Dampak |
| --- | --- | --- |
| OQ-21 | Ukuran tim dan peran | Durasi, DoD-8, pemisahan peran |
| OQ-24 (baru) | Durasi iterasi dan kapasitas per iterasi | Seluruh jadwal |
| OQ-25 (baru) | Target tanggal demo/rilis (bila ada) | Prioritas dan pemotongan cakupan |
| OQ-26 (baru) | Porsi kapasitas untuk hutang teknis | Bagian 9 |
| OQ-01, OQ-03, OQ-14 | Level, indikator wajib, kesegaran | EP-01, EP-09 |
| OQ-04 | Metode skor | G-2 |
| OQ-05, OQ-06, OQ-09 | Auth, basemap, provider AI | EP-12, BL-068, BL-103 |
| OQ-08, OQ-23 | Hosting publik, uji penetrasi | G-4, BL-146 |

## 14. Riwayat Revisi

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 0.1 | 20 Okt 2026 | Draft awal berdasarkan PRD, SRS, SDD, Data Dictionary, UX Flow, dan Test Plan |
