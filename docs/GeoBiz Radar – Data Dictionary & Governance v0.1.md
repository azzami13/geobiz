# GeoBiz Radar — Data Dictionary & Data Governance

**Versi:** 0.1 **Tanggal:** 20 Oktober 2026 **Status:** Draft untuk ditinjau **Rujukan:** PRD v0.2, SRS v0.1, SDD v0.1 **Dokumen berikutnya:** UX Flow & Acceptance Criteria (sesi 5)

## 0. Konvensi

- **\[K\]** terkonfirmasi, **\[R\]** rekomendasi desain, **\[T\]** terbuka: nilai ditetapkan setelah audit berkas DS-01/DS-04 atau keputusan lain.
- Nama tabel dan kolom memakai `snake_case` bahasa Inggris; nilai enumerasi memakai huruf kapital; teks tampilan ke pengguna berbahasa Indonesia.
- Kolom: **PK** primary key, **FK** foreign key, **NN** not null, **UQ** unique.
- Dokumen ini menurunkan kelompok tabel di SDD bagian 6 menjadi kolom, tipe, kendala, dan aturan validasi. Dokumen ini juga menetapkan tata kelola data: siapa yang boleh mengubah apa, bagaimana dataset diaudit, dan kapan data layak dipakai.

## 1. Prinsip Data

| ID | Prinsip | Rujukan |
| --- | --- | --- |
| DP-01 | Official-first: sumber pemerintah/otoritas publik diprioritaskan | PRD 8 |
| DP-02 | Verifikasi pada tingkat berkas/respons, bukan hanya metadata katalog | PRD 8 |
| DP-03 | Bedakan periode referensi, tanggal publikasi, dan tanggal akses | FR-C02 |
| DP-04 | Data hilang bukan nol dan bukan otomatis buruk | FR-D07 |
| DP-05 | Kunci wilayah adalah kode wilayah resmi, bukan nama | FR-I05 |
| DP-06 | Setiap nilai dapat ditelusuri ke versi dataset | FR-C01 |
| DP-07 | Data demo terpisah dan berlabel | DR-04 |
| DP-08 | Dataset yang lisensinya tidak jelas tidak dipakai untuk rilis publik | FR-C04 |
| DP-09 | Hasil analisis tak berubah; koreksi menghasilkan versi baru | BR-13 |
| DP-10 | Data pribadi pengguna diminimalkan | FR-H03 |

## 2. Enumerasi Bersama

### 2.1 `value_status` (status nilai)

| Nilai | Makna | Dipakai dalam skor? |
| --- | --- | --- |
| `VALID` | Nilai ada dan lolos validasi | Ya |
| `ZERO` | Nol yang sah (bukan hilang) | Ya |
| `MISSING` | Tidak tersedia pada sumber | Tidak |
| `NOT_APPLICABLE` | Tidak berlaku untuk wilayah/indikator itu | Tidak |
| `STALE` | Periode melewati batas kesegaran | Tidak (tampil dengan peringatan) |
| `INVALID` | Gagal validasi (rentang, satuan, koordinat) | Tidak |

### 2.2 `audit_status` (status audit dataset)

| Nilai | Makna | Boleh dipakai analisis? |
| --- | --- | --- |
| `PENDING` | Belum diaudit | Tidak |
| `ACCEPTED` (DITERIMA) | Lolos seluruh pemeriksaan | Ya |
| `CONDITIONAL` (BERSYARAT) | Lolos dengan batasan tertulis | Ya, dengan peringatan dan batasan tampil |
| `NEEDS_FIX` (PERLU\_PERBAIKAN) | Ada masalah yang dapat diperbaiki | Tidak |
| `REJECTED` (DITOLAK) | Tidak layak | Tidak |

### 2.3 `source_kind`

`OFFICIAL_STAT` (statistik resmi), `OFFICIAL_OPEN_DATA` (portal data terbuka pemerintah), `OFFICIAL_GEOSPATIAL`, `PUBLIC_VERIFIED` (sumber publik terverifikasi), `DEMO` (sintetis).

### 2.4 `geo_level`

`PROVINCE`, `REGENCY_CITY` (kabupaten/kota), `DISTRICT` (kecamatan), `VILLAGE` (desa/kelurahan). Level awal yang didukung: **\[T: OQ-01\]**, kandidat `REGENCY_CITY`.

### 2.4a `prospect_status`

`NEW` (BARU), `CONSIDERING` (DIPERTIMBANGKAN), `SURVEY` (SURVEI), `REJECTED_BY_USER` (DITOLAK), `SELECTED` (DIPILIH).

### 2.5 `analysis_status`

`SCORED`, `COMPARED_ONLY`, `CANNOT_ASSESS` (TIDAK\_DAPAT\_DINILAI).

### 2.6 `reason_code` (alasan ketidaklayakan)

`TINGKAT_BERBEDA`, `DEFINISI_BERBEDA`, `PERIODE_BERBEDA`, `SUMBER_BERBEDA`, `NILAI_TIDAK_LENGKAP`, `INDIKATOR_STALE`, `DATASET_TIDAK_LOLOS_AUDIT`, `KELENGKAPAN_DI_BAWAH_AMBANG`, `WILAYAH_KURANG_DARI_DUA`, `METODE_TIDAK_AKTIF`, `DATA_DEMO` (sesuai Lampiran A SRS).

### 2.7 `license_redistribution`

`ALLOWED`, `ALLOWED_WITH_ATTRIBUTION`, `RESTRICTED`, `UNKNOWN`. Nilai `UNKNOWN` memblokir rilis publik dan ekspor (ERR-401) sampai diverifikasi.

## 3. Kamus Data per Tabel

### 3.1 `regions`

| Kolom | Tipe | Kendala | Deskripsi / aturan |
| --- | --- | --- | --- |
| `code` | text | PK | Kode wilayah resmi (format mengikuti sistem kode Kemendagri/BPS yang dipilih **\[T\]**) |
| `name` | text | NN | Nama resmi saat ini |
| `geo_level` | enum | NN | Lihat 2.4 |
| `parent_code` | text | FK → regions.code | Induk administratif |
| `geom` | geometry(MultiPolygon, 4326) | NN | Batas wilayah; indeks GiST |
| `geom_source_version_id` | uuid | FK | Versi dataset geometri (**\[T: OQ-10\]**) |
| `valid_from` / `valid_to` | date |  | Untuk perubahan batas/pemekaran |
| `is_active` | boolean | NN |  |

Aturan: kode unik per level; `parent_code` konsisten dengan `geo_level`; pemekaran dicatat dengan `valid_from/valid_to`, bukan menimpa baris.

### 3.2 `region_code_map`

Pemetaan kode antar sumber (mis. kode BPS vs kode Kemendagri).

| Kolom | Tipe | Kendala | Deskripsi |
| --- | --- | --- | --- |
| `id` | uuid | PK |  |
| `source_system` | text | NN | Mis. `BPS`, `KEMENDAGRI`, `OPEN_DATA_BANDUNG` |
| `source_code` | text | NN | Kode pada sumber |
| `region_code` | text | FK, NN | Kode kanonis |
| `mapping_confidence` | enum | NN | `EXACT`, `MANUAL_VERIFIED` |

UQ (`source_system`, `source_code`). Pemetaan `FUZZY` berdasarkan nama **tidak diperbolehkan**; baris tak terpetakan dilaporkan di laporan kualitas.

### 3.3 `datasets`

| Kolom | Tipe | Kendala | Deskripsi |
| --- | --- | --- | --- |
| `id` | uuid | PK |  |
| `code` | text | UQ, NN | Mis. `DS-01` |
| `title` | text | NN | Judul resmi dataset |
| `publisher` | text | NN | Penerbit (mis. BPS, Dinas Pariwisata) |
| `source_kind` | enum | NN | Lihat 2.3 |
| `catalog_url` | text |  | URL katalog/portal |
| `file_url` | text |  | URL berkas/API tempat data diperoleh |
| `theme` | text |  | Mis. `usaha_kafe`, `demografi` |
| `geo_level` | enum |  | Tingkat geografis data |
| `license_name` | text |  | Nama lisensi/ketentuan |
| `license_url` | text |  |  |
| `license_redistribution` | enum | NN, default `UNKNOWN` | Lihat 2.7 |
| `attribution_text` | text |  | Teks atribusi yang wajib ditampilkan (FR-C04) |
| `update_frequency` | text |  | Mis. tahunan |
| `owner_contact` | text |  | Kontak penerbit bila ada |
| `notes` | text |  | Catatan |

### 3.4 `dataset_versions`

| Kolom | Tipe | Kendala | Deskripsi |
| --- | --- | --- | --- |
| `id` | uuid | PK |  |
| `dataset_id` | uuid | FK, NN |  |
| `version_label` | text | NN | Mis. `2026-10-20-a` |
| `reference_period_start` | date |  | Awal periode referensi (kejadian data) |
| `reference_period_end` | date |  | Akhir periode referensi |
| `published_at` | date |  | Tanggal publikasi oleh penerbit |
| `accessed_at` | timestamptz | NN | Tanggal akses/unduh oleh tim |
| `file_checksum` | text | NN | SHA-256 berkas mentah |
| `raw_file_path` | text |  | Lokasi berkas mentah |
| `row_count` | integer |  |  |
| `is_active` | boolean | NN | Versi aktif untuk analisis |
| `metadata_discrepancy_note` | text |  | Mis. perbedaan periode antar katalog (kasus DS-04) |

Aturan: tiga tanggal (periode referensi, publikasi, akses) tidak boleh digabung (DP-03). Hanya satu versi aktif per dataset. UQ (`dataset_id`, `file_checksum`) untuk idempotensi impor.

### 3.5 `dataset_audits`

| Kolom | Tipe | Kendala | Deskripsi |
| --- | --- | --- | --- |
| `id` | uuid | PK |  |
| `dataset_version_id` | uuid | FK, NN |  |
| `audit_status` | enum | NN | Lihat 2.2 |
| `reasons` | text | NN | Alasan keputusan |
| `limitations` | text |  | Wajib terisi bila `CONDITIONAL` |
| `checklist` | jsonb | NN | Hasil daftar periksa (bagian 6.2) |
| `audited_by` | uuid | FK users |  |
| `audited_at` | timestamptz | NN |  |

Aturan: perubahan status menambah baris baru (riwayat), tidak menimpa. Status aktif = baris terbaru.

### 3.6 `indicator_definitions`

| Kolom | Tipe | Kendala | Deskripsi |
| --- | --- | --- | --- |
| `id` | text | PK | Mis. `IND_POP_TOTAL` |
| `name_id` | text | NN | Nama dalam bahasa Indonesia |
| `description` | text | NN | Definisi operasional |
| `unit` | text | NN | Satuan (mis. `jiwa`, `usaha`, `jiwa/km2`, `rupiah`) |
| `geo_levels` | enum\[\] | NN | Level yang valid |
| `kind` | enum | NN | `RAW` (dari sumber) atau `DERIVED` (terhitung) |
| `formula_ref` | text |  | Rujukan fungsi domain untuk `DERIVED` |
| `inputs` | text\[\] |  | Indikator masukan untuk `DERIVED` |
| `completeness_rule` | text | NN | Definisi eksplisit pembilang dan penyebut (BR-06) |
| `max_age_years` | numeric |  | Batas kesegaran; **\[T\]** per indikator (BR-08) |
| `period_tolerance_years` | numeric |  | Toleransi selisih periode antarwilayah (BR-03) **\[T\]** |
| `min_completeness` | numeric |  | Ambang minimum (BR-09) **\[T\]**, harus disertai dasar tertulis |
| `is_required_for_scoring` | boolean | NN |  |
| `direction_note` | text |  | Catatan arah pengaruh; arah final ditetapkan di metode skor (BR-11) |
| `limitations` | text |  | Keterbatasan interpretasi |

### 3.7 `indicator_values`

| Kolom | Tipe | Kendala | Deskripsi |
| --- | --- | --- | --- |
| `id` | uuid | PK |  |
| `region_code` | text | FK, NN |  |
| `indicator_id` | text | FK, NN |  |
| `dataset_version_id` | uuid | FK, NN | Provenance (DP-06) |
| `reference_period` | text | NN | Mis. `2023` atau `2023-Q4` |
| `value` | numeric |  | `NULL` bila status bukan `VALID`/`ZERO` |
| `unit` | text | NN | Salinan satuan saat impor |
| `status` | enum | NN | Lihat 2.1 |
| `status_note` | text |  | Alasan (mis. sumber memuat tanda strip) |
| `source_row_ref` | text |  | Rujukan baris pada berkas mentah |

UQ (`region_code`, `indicator_id`, `dataset_version_id`, `reference_period`). CHECK: `status IN ('VALID','ZERO')` ⇔ `value IS NOT NULL`; `status = 'ZERO'` ⇒ `value = 0`. Tanda `-`, `...`, `n/a` pada sumber **tidak** boleh dikonversi ke 0 secara diam-diam; petakan sesuai tabel 5.3.

### 3.8 `business_points`

| Kolom | Tipe | Kendala | Deskripsi |
| --- | --- | --- | --- |
| `id` | uuid | PK |  |
| `dataset_version_id` | uuid | FK, NN |  |
| `name` | text | NN | Nama usaha (data tidak tepercaya: wajib di-escape) |
| `category` | text |  | Jenis (rumah makan/restoran/kafe) bila tersedia |
| `address` | text |  |  |
| `region_code` | text | FK | Wilayah hasil pemetaan; dapat diturunkan secara spasial dari `geom` bila kode tidak ada **\[T\]** |
| `geom` | geometry(Point, 4326) |  | Titik; `NULL` bila koordinat invalid |
| `data_year` | integer |  | Tahun pada sumber |
| `coord_status` | enum | NN | `VALID`, `INVALID`, `MISSING`, `OUT_OF_RANGE`, `SWAPPED_CORRECTED` |
| `dedup_key` | text |  | Hash nama+alamat ternormalisasi |

Aturan koordinat (FR-I04): lintang antara -8,0 dan -5,5 dan bujur antara 106,0 dan 109,0 untuk Jawa Barat **\[R: rentang diverifikasi terhadap batas provinsi\]**; titik (0,0) tidak valid; indikasi lintang/bujur tertukar dikoreksi hanya jika hasil koreksi jatuh dalam rentang dan ditandai `SWAPPED_CORRECTED`. Titik di luar poligon wilayah yang dinyatakan pada kode wilayah ditandai untuk ditinjau.

### 3.9 `scoring_methods`

| Kolom | Tipe | Kendala | Deskripsi |
| --- | --- | --- | --- |
| `id` | text | PK | Mis. `scoring_cafe_v0_1` |
| `version` | text | NN |  |
| `status` | enum | NN | `DRAFT`, `ACTIVE`, `RETIRED` |
| `scenario` | text | NN | Mis. `cafe_restaurant` |
| `parameters` | jsonb | NN | Divalidasi skema; berisi indikator wajib/opsional, arah, normalisasi, kebijakan nilai hilang, kategori **\[T: Lampiran B SRS\]** |
| `documentation_url` | text | NN | Dokumen metode berversi |
| `created_at` | timestamptz | NN |  |

Aturan: metode `ACTIVE` tidak diubah; perubahan = versi baru (NFR-A03). Metode tanpa dokumentasi tidak boleh berstatus `ACTIVE`.

### 3.10 `analyses`, `analysis_regions`, `analysis_indicators` (immutable)

**`analyses`**

| Kolom | Tipe | Kendala | Deskripsi |
| --- | --- | --- | --- |
| `id` | uuid | PK |  |
| `scenario` | text | NN |  |
| `geo_level` | enum | NN |  |
| `mode` | enum | NN | `STANDARD` atau `EXPLORATORY` |
| `status` | enum | NN | Lihat 2.5 |
| `method_id` | text | FK |  |
| `method_version` | text |  |  |
| `dataset_version_ids` | uuid\[\] | NN | Seluruh versi yang dipakai |
| `eligibility` | jsonb | NN | Hasil lengkap: lolos/tidak, `reason_code[]`, per indikator |
| `is_demo` | boolean | NN | Data demo ikut dipakai |
| `input_hash` | text | NN | Hash masukan untuk uji reproduksibilitas |
| `owner_id` | uuid | FK users | `NULL` untuk sesi pengunjung |
| `session_key` | text |  | Untuk pengunjung (akses terbatas sesi) |
| `created_at` | timestamptz | NN |  |

Tidak ada UPDATE/DELETE aplikasi pada tabel ini kecuali penghapusan akun (FR-H04). Penegakan dengan izin DB atau pemicu.

**`analysis_regions`**: `analysis_id`, `region_code`, `rank` (NULL bila tidak diberi peringkat), `score` (NULL bila tidak dinilai), `category`, `supporting_factors` (jsonb), `limiting_factors` (jsonb), `missing_info` (jsonb).

**`analysis_indicators`**: `analysis_id`, `region_code`, `indicator_id`, `value`, `unit`, `reference_period`, `status`, `dataset_version_id`, `comparability` (jsonb: lolos/gagal dan alasan).

### 3.11 `explanations`

| Kolom | Tipe | Kendala | Deskripsi |
| --- | --- | --- | --- |
| `id` | uuid | PK |  |
| `analysis_id` | uuid | FK, NN |  |
| `audience` | enum | NN | `GENERAL` atau `TECHNICAL` |
| `provider` | text | NN | `template` atau nama provider |
| `text` | text | NN | Teks tervalidasi |
| `is_ai_generated` | boolean | NN |  |
| `validation_result` | jsonb | NN | Hasil pemeriksa keluaran (FR-E03) |
| `created_at` | timestamptz | NN |  |

### 3.12 `users`, `sessions`

| Tabel | Kolom | Catatan |
| --- | --- | --- |
| `users` | `id` (PK), `email` (UQ, NN), `password_hash` (bila dipakai), `display_name`, `role` (`USER`, `DATA_ADMIN`), `created_at`, `deleted_at` | Data minimal (DP-10); tidak menyimpan data sensitif tambahan |
| `sessions` | `id` (PK), `user_id` (FK), `expires_at`, `created_at` | Kedaluwarsa dan pembatalan (FR-H02) |

### 3.13 `prospects`, `prospect_notes`

| Tabel | Kolom | Catatan |
| --- | --- | --- |
| `prospects` | `id`, `owner_id` (FK, NN), `analysis_id` (FK, NN), `title`, `status` (enum 2.4a, NN), `created_at`, `updated_at` | `analysis_id` bersifat tetap (snapshot, FR-G02) |
| `prospect_notes` | `id`, `prospect_id` (FK), `body` (NN, batas panjang **\[T\]**), `created_at`, `updated_at` | Teks pengguna di-escape saat render (NFR-S05) |

### 3.14 `ingestion_runs`, `quality_reports`, `audit_log`

| Tabel | Kolom utama | Deskripsi |
| --- | --- | --- |
| `ingestion_runs` | `id`, `dataset_id`, `dataset_version_id`, `adapter`, `started_at`, `finished_at`, `status` (`SUCCESS`, `FAILED`, `ROLLED_BACK`), `error_summary` | Satu baris per impor |
| `quality_reports` | `id`, `dataset_version_id`, `total_rows`, `null_counts` (jsonb per kolom), `duplicate_rows`, `invalid_coordinates`, `unmapped_region_rows`, `region_coverage` (jsonb), `rejected_rows` (jsonb ringkas), `generated_at` | Metrik bagian 6.3 |
| `audit_log` | `id`, `actor_id`, `action`, `entity`, `entity_id`, `details` (jsonb), `at` | Perubahan status dataset, impor, ekspor, penghapusan |

## 4. Katalog Indikator Kandidat

Seluruhnya berstatus **\[T\]** sampai audit berkas menetapkan indikator yang benar-benar dapat dihitung. Tabel ini adalah titik awal definisi, bukan keputusan.

| ID | Indikator | Jenis | Satuan | Sumber kandidat | Catatan interpretasi |
| --- | --- | --- | --- | --- | --- |
| IND\_POP\_TOTAL | Jumlah penduduk | RAW | jiwa | BPS (jumlah penduduk kab/kota Jabar), Dalam Angka | Tidak otomatis menunjukkan daya beli |
| IND\_AREA\_KM2 | Luas wilayah | RAW | km2 | BPS / geometri | Dipakai untuk kepadatan |
| IND\_POP\_DENSITY | Kepadatan penduduk | DERIVED | jiwa/km2 | Turunan dua indikator di atas | Periode penduduk dan luas harus sebanding |
| IND\_POP\_GROWTH | Laju pertumbuhan penduduk | RAW | persen/tahun | BPS | Konteks tren |
| IND\_FNB\_COUNT | Jumlah usaha restoran/rumah makan/kafe | RAW | usaha | DS-01, DS-06 | Definisi usaha dan cakupan harus diperiksa; jumlah tinggi bukan otomatis buruk (BR-11) |
| IND\_FNB\_PER\_10K | Usaha makan-minum per 10.000 penduduk | DERIVED | usaha/10.000 jiwa | IND\_FNB\_COUNT, IND\_POP\_TOTAL | Syarat periode sama |
| IND\_FNB\_POINTS | Titik usaha terpetakan | RAW | titik | DS-04 | Hanya Kota Bandung pada kandidat; bukan bukti cakupan lengkap |
| IND\_GRDP | PDRB | RAW | rupiah | BPS Jawa Barat | Pelengkap, bukan prediksi omzet |
| IND\_HDI | Indeks Pembangunan Manusia | RAW | indeks | BPS Jawa Barat | Konteks sosial-ekonomi |
| IND\_FOOD\_CONSUMPTION | Konsumsi makanan/minuman jadi | RAW | rupiah/kapita **\[T\]** | Statistik konsumsi BPS **\[T: periksa cakupan wilayah dan definisi\]** | Proksi konteks konsumsi |
| IND\_DISASTER\_RISK | Indeks/risiko bencana | RAW | indeks **\[T\]** | InaRISK BNPB | Pertimbangan kelayakan lokasi; periksa lisensi dan tingkat geografis |
| IND\_ACCESS | Aksesibilitas/jarak ke fasilitas atau transportasi | DERIVED **\[T\]** | km | Perlu dataset spasial konsisten | Belum ada sumber terverifikasi |

## 5. Aturan Validasi Data

### 5.1 Validasi Berkas dan Skema

| ID | Aturan | Tindakan jika gagal |
| --- | --- | --- |
| VR-01 | Kolom wajib ada dan bertipe sesuai skema adapter | Impor dibatalkan (ERR-701) |
| VR-02 | Encoding terbaca (UTF-8), pemisah dan format angka sesuai | Impor dibatalkan atau dikonversi dengan catatan |
| VR-03 | Checksum berkas dicatat; berkas yang sama tidak diimpor ulang | Lewati (idempoten) |
| VR-04 | Satuan eksplisit dan sesuai definisi indikator | Baris `INVALID` |
| VR-05 | Rentang nilai masuk akal (tidak negatif untuk jumlah, persentase 0 s.d. 100) | Baris `INVALID` |
| VR-06 | Periode referensi terdeteksi dan diformat kanonis | Baris ditolak bila tidak ada periode |
| VR-07 | Tidak ada duplikasi kunci alami (`region_code`, `indicator_id`, periode) dalam satu versi | Duplikasi dilaporkan; ambil aturan resolusi tertulis atau tolak |

### 5.2 Validasi Wilayah dan Spasial

| ID | Aturan | Tindakan |
| --- | --- | --- |
| VR-10 | Kode wilayah dipetakan lewat `region_code_map` | Baris tak terpetakan dilaporkan, tidak dimuat |
| VR-11 | Koordinat dalam rentang dan bukan (0,0) | `coord_status` sesuai 3.8 |
| VR-12 | Titik berada dalam poligon wilayah yang dinyatakan (bila kode wilayah ada) | Tandai untuk ditinjau |
| VR-13 | Geometri valid (`ST_IsValid`) dan bersistem EPSG:4326 | Perbaiki dengan prosedur terdokumentasi atau tolak |
| VR-14 | Duplikat titik usaha (nama + alamat ternormalisasi + koordinat dekat) | Tandai, jangan hapus diam-diam |

### 5.3 Penanganan Penanda Nilai pada Sumber

| Penanda pada berkas | Dipetakan ke `value_status` | Catatan |
| --- | --- | --- |
| Angka 0 yang sah | `ZERO` | Hanya jika definisi sumber menyatakan nol sebagai nilai |
| Sel kosong | `MISSING` |  |
| `-`, `...`, `n.a`, `tt` (tidak tersedia) | `MISSING` | Periksa legenda sumber; beberapa sumber memakai `-` untuk nol |
| Keterangan "tidak berlaku" | `NOT_APPLICABLE` |  |
| Nilai di luar rentang | `INVALID` |  |
| Periode melewati batas kesegaran indikator | `STALE` | Ditetapkan saat analisis/muat berdasarkan `max_age_years` |

Arti tanda strip dan singkatan lain dibaca dari catatan/legenda sumber dan dicatat di `status_note`; tidak ditebak.

## 6. Tata Kelola Data

### 6.1 Peran dan Tanggung Jawab

| Peran | Tanggung jawab | Hak |
| --- | --- | --- |
| Data Admin | Mengimpor, memeriksa laporan kualitas, menetapkan `audit_status`, memelihara registri dataset | Menjalankan CLI impor, menulis `dataset_audits`, mengaktifkan versi |
| Pemilik Produk | Menyetujui indikator wajib, ambang kelengkapan, dan metode skor; menyetujui status BERSYARAT | Menyetujui perubahan metode |
| Pengembang | Menjaga adapter, skema, dan uji | Tidak mengubah status audit |
| Pengguna | Memakai data; tidak mengubah dataset | Hanya baca |

Persetujuan dua pihak **\[R\]**: status `ACCEPTED`/`CONDITIONAL` memerlukan Data Admin dan Pemilik Produk pada rilis publik; pada fase awal satu orang dapat memegang kedua peran asalkan keputusan dicatat di `audit_log`.

### 6.2 Daftar Periksa Audit Dataset

Dilakukan pada **berkas asli**, bukan hanya metadata katalog (DP-02).

| No | Pemeriksaan | Bukti yang dicatat |
| --- | --- | --- |
| 1 | Berkas diunduh; tanggal akses dan checksum dicatat | `accessed_at`, `file_checksum` |
| 2 | Penerbit dan kewenangan sumber terverifikasi | `publisher`, `source_kind` |
| 3 | Kolom, format, satuan, definisi, dan periode dipahami | Data dictionary sumber |
| 4 | Periode referensi, tanggal publikasi, dan tanggal akses dipisahkan; ketidakkonsistenan metadata antar katalog dicatat | `metadata_discrepancy_note` |
| 5 | Jumlah baris, nilai kosong, duplikasi, koordinat invalid, cakupan wilayah dihitung | `quality_reports` |
| 6 | Pemetaan kode wilayah dan baris tak terpetakan diperiksa | `region_code_map`, laporan |
| 7 | Hak penggunaan, atribusi, dan hak redistribusi diperiksa | `license_*`, `attribution_text` |
| 8 | Perbandingan silang dengan sumber statistik relevan (mis. DS-01 vs BPS) | Catatan selisih |
| 9 | Keputusan akhir dan batasan ditulis | `dataset_audits` |

**Kriteria keputusan** **\[R\]**:

- `ACCEPTED`: seluruh pemeriksaan lolos, lisensi jelas, cakupan memadai untuk tingkat geografis yang diklaim.
- `CONDITIONAL`: dapat dipakai dengan batasan tertulis (mis. hanya wilayah tertentu, periode tertentu, atau tanpa klaim kelengkapan).
- `NEEDS_FIX`: masalah dapat diperbaiki (mis. pemetaan kode, format).
- `REJECTED`: lisensi melarang, data tidak dapat diverifikasi, atau cakupan terlalu cacat.

### 6.3 Metrik Kualitas Data

| Metrik | Definisi | Keluaran |
| --- | --- | --- |
| Kelengkapan baris | Baris valid dibagi total baris | Persen, disimpan beserta pembilang dan penyebut |
| Kelengkapan wilayah | Jumlah wilayah berstatus `VALID/ZERO` dibagi wilayah yang diharapkan pada level tersebut | Per indikator (BR-06) |
| Tingkat duplikasi | Baris duplikat dibagi total | Persen |
| Koordinat invalid | Titik `INVALID`/`OUT_OF_RANGE` dibagi total titik | Persen |
| Baris tak terpetakan | Baris tanpa kode wilayah dibagi total | Persen |
| Usia data | Tahun saat ini dikurangi tahun referensi terbaru | Tahun; dibandingkan dengan `max_age_years` |
| Selisih silang sumber | Selisih relatif jumlah antara dua sumber untuk wilayah yang sama | Persen; ambang penerimaan **\[T\]** |

Ambang numerik penerimaan **tidak ditetapkan sekarang** dan harus berdasarkan temuan audit dan alasan tertulis, bukan angka pilihan sembarang (BR-09).

### 6.4 Kesegaran dan Siklus Pembaruan

- Setiap indikator memiliki `max_age_years` sendiri **\[T\]**; nilai yang melewatinya berstatus `STALE` dan tidak ikut skor (FR-C07).
- Dataset historis tetap boleh dipakai untuk tren dengan tahun referensi ditampilkan; tidak boleh diperlakukan sebagai kondisi terkini.
- Peninjauan berkala **\[R\]**: Data Admin memeriksa versi baru dataset aktif minimal sekali per semester atau saat penerbit memperbarui; hasil dicatat di `audit_log`.
- Versi dataset baru tidak menimpa versi lama; prospek lama tetap menunjuk Analysis lama dan diberi tanda pembaruan (FR-G06).

### 6.5 Lisensi, Atribusi, dan Redistribusi

| Aturan | Isi |
| --- | --- |
| LG-01 | Lisensi dan atribusi dicatat per dataset sebelum dataset berstatus `ACCEPTED`/`CONDITIONAL` |
| LG-02 | `license_redistribution = UNKNOWN` memblokir rilis publik dan ekspor atas data tersebut |
| LG-03 | Atribusi tampil di UI dan semua ekspor (FR-C04, FR-F05) |
| LG-04 | Dataset berbayar atau berlisensi eksklusif tidak dipakai pada MVP |
| LG-05 | Geometri batas wilayah diperlakukan sebagai dataset: sumber, lisensi, versi dicatat (**\[T: OQ-10\]**) |
| LG-06 | Konfirmasi ketentuan penggunaan dilakukan dengan membaca ketentuan portal penerbit; bila ambigu, hubungi penerbit dan catat hasilnya |

Dokumen ini bukan nasihat hukum. Kepastian hukum atas lisensi data pemerintah perlu dikonfirmasi dengan penerbit atau penasihat hukum sebelum rilis publik.

### 6.6 Data Pribadi dan Retensi

| Aturan | Isi |
| --- | --- |
| PV-01 | Hanya email dan nama tampilan yang dikumpulkan pada MVP; tidak ada data lokasi pribadi pengguna |
| PV-02 | Catatan prospek adalah data pengguna; hanya pemilik yang dapat membaca (NFR-S02) |
| PV-03 | Payload ke AI tidak memuat email, nama pengguna, atau isi catatan (NFR-S06) |
| PV-04 | Penghapusan akun menghapus pengguna, sesi, prospek, catatan, dan Analysis milik pengguna (FR-H04) |
| PV-05 | Log tidak memuat data pribadi |
| PV-06 | Masa simpan Analysis pengunjung dan data akun tidak aktif: **\[T: DR-05\]** |

Catatan: nama usaha dan alamat pada `business_points` berasal dari dataset publik tentang badan usaha; apabila memuat data perseorangan, kelayakan publikasi ulang diperiksa pada audit lisensi.

### 6.7 Pengelolaan Perubahan

- Perubahan definisi indikator, ambang, atau metode skor memerlukan: versi baru, pembaruan dokumen ini, uji regresi, dan entri di Decision Log.
- Perubahan skema DB dilakukan lewat migrasi berversi dan menyertakan pembaruan kamus data.
- Dataset demo disimpan di `data/fixtures` dan tidak boleh dimuat ke basis data mode nyata (`FEATURE_DEMO_DATA`).

## 7. Registri Sumber Data

Status semuanya **PENDING**; tidak ada dataset yang sudah dinyatakan lolos audit. Keterangan cakupan berasal dari metadata katalog dan harus diverifikasi pada berkas asli.

| ID | Dataset/sumber | Penerbit | Cakupan menurut katalog | Level | Peran di MVP | Hal yang wajib diperiksa |
| --- | --- | --- | --- | --- | --- | --- |
| DS-01 | Jumlah usaha restoran, rumah makan, dan kafe berdasarkan kab/kota di Jawa Barat | Portal Satu Data Indonesia (penerbit data: perlu dikonfirmasi) | 2013–2023 | Kab/kota | Prioritas: indikator kompetisi agregat | Definisi usaha, kelengkapan kab/kota, kesinambungan serial, lisensi |
| DS-02 | Jumlah kafe berdasarkan kab/kota di Jawa Barat | Satu Data (perlu verifikasi) | 2014–2021 | Kab/kota | Pembanding DS-01 | URL sumber, isi, definisi kafe vs rumah makan |
| DS-03 | Tenaga kerja kafe menurut jenis kelamin dan kab/kota | Satu Data (perlu verifikasi) | 2014–2021 | Kab/kota | Pelengkap | Kemungkinan terlalu lama; kemungkinan keluar dari MVP |
| DS-04 | Data rumah makan, restoran, cafe di Kota Bandung | Dinas Kebudayaan dan Pariwisata Kota Bandung (via Satu Data / Open Data Kota Bandung) | Metadata katalog: 2020–2022 pada satu entri, hingga 2024 pada katalog lain; masih dalam proses pemenuhan prinsip Satu Data | Titik | Peta pesaing Kota Bandung | Perbedaan metadata periode, kelengkapan, koordinat, duplikasi, kemutakhiran |
| DS-05 | Statistik Penyediaan Makanan Minuman 2024 | BPS RI | Rilis 31 Des 2025; survei 2025 untuk usaha tahun 2024 | Provinsi/KBLI | Konteks industri | Bukan data lokasi; periode referensi berbeda dari tahun publikasi |
| DS-06 | Tabel jumlah rumah makan, restoran, kafe | BPS Jawa Barat / BPS Kab. Bandung Barat | Beragam (mis. 2018–2021 pada satu tabel) | Kab/kota | Pembanding silang DS-01 | Periode, definisi, kesesuaian dengan DS-01 |
| DS-07 | Dalam Angka 2026: Kota Bandung, Kota Cimahi, Kab. Bandung, Kab. Bandung Barat, Kab. Sumedang | BPS setempat | Edisi 2026 (periode data per tabel diperiksa) | Kab/kota (dan kecamatan) | Demografi dan konteks wilayah | Periode per tabel, keseragaman antar BPS |
| DS-08 | PDRB dan IPM kab/kota Jawa Barat | BPS Jawa Barat | Perlu diverifikasi | Kab/kota | Indikator ekonomi/sosial | Tahun, harga berlaku/konstan, definisi |
| DS-09 | Jumlah penduduk dan laju pertumbuhan kab/kota Jawa Barat | BPS | Perlu diverifikasi | Kab/kota | Demografi | Tahun proyeksi vs sensus |
| DS-10 | Geometri batas administrasi Jawa Barat | **\[T: OQ-10\]** | **\[T\]** | Kab/kota dan lebih rinci | Peta dan kepadatan | Sumber resmi, lisensi, versi, kesesuaian kode wilayah |
| DS-11 | InaRISK (risiko bencana) dan data kejadian bencana | BNPB | **\[T\]** | Spasial | Pertimbangan risiko lokasi (opsional) | Lisensi, format, tingkat geografis |

Ketersediaan akses programatik (WebAPI BPS) dievaluasi per dataset, dengan mencatat kunci API, batas akses, dan ketentuan layanan.

## 8. Data Demo (Sintetis)

| Aturan | Isi |
| --- | --- |
| DM-01 | Seluruh baris demo berpenanda `source_kind = DEMO` dan `is_demo` pada Analysis |
| DM-02 | Nama wilayah demo memakai wilayah nyata hanya jika nilai jelas fiktif dan ditandai; sebaiknya memakai kode/nama fiktif untuk menghindari salah tafsir **\[R\]** |
| DM-03 | UI, PDF, dan CSV menampilkan label DEMO (FR-A07) |
| DM-04 | Hasil berdata demo tidak pernah berstatus `SCORED` sebagai analisis bisnis (BR-12); skor demo hanya untuk menguji alur dan ditandai |
| DM-05 | Pembangkit data demo deterministik (seed tetap) agar uji dapat diulang |

## 9. Ketertelusuran

| Dokumen | Elemen yang diturunkan di sini |
| --- | --- |
| PRD 8, 9 | Prinsip data (1), kebijakan sumber (7), aturan status nilai (2.1) |
| SRS FR-C, FR-I | Kamus `datasets`, `dataset_versions`, `dataset_audits`, `quality_reports`, aturan validasi (5), daftar periksa audit (6.2) |
| SRS BR-01 s.d. BR-12 | Atribut indikator (3.6), enumerasi alasan (2.6) |
| SRS DR-01 s.d. DR-05 | Kamus tabel (3), data demo (8), retensi (6.6) |
| SDD 6 | Kolom, kendala, dan aturan kunci wilayah (3) |
| SDD 7 | Aturan validasi pipeline (5) |

## 10. Keputusan Terbuka

| ID | Keputusan | Dampak |
| --- | --- | --- |
| OQ-01 | Level geografis awal | `geo_level`, indikator yang valid |
| OQ-02 | Dataset yang lolos audit | Registri (7), status audit |
| OQ-03 | Indikator wajib dan ambang kelengkapan | `indicator_definitions` |
| OQ-10 | Sumber dan lisensi geometri | `regions`, DS-10 |
| OQ-13 (baru) | Sistem kode wilayah kanonis (Kemendagri vs BPS) | `regions.code`, `region_code_map` |
| OQ-14 (baru) | Batas kesegaran (`max_age_years`) dan toleransi periode per indikator | BR-03, BR-08 |
| OQ-15 (baru) | Ambang penerimaan selisih silang sumber | Kriteria audit |
| OQ-16 (baru) | Aturan resolusi duplikat di sumber | VR-07 |
| DR-05 | Retensi data pengguna | PV-06 |

## 11. Riwayat Revisi

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 0.1 | 20 Okt 2026 | Draft awal berdasarkan PRD v0.2, SRS v0.1, SDD v0.1 |
