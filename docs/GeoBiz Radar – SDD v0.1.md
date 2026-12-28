# GeoBiz Radar — Software Design Document (SDD) / Arsitektur Teknis

**Versi:** 0.1 **Tanggal:** 20 Oktober 2026 **Status:** Draft untuk ditinjau **Rujukan:** PRD v0.2, SRS v0.1 **Dokumen berikutnya:** Data Dictionary & Data Governance (sesi 4)

## 0. Konvensi

- **\[K\]** terkonfirmasi di dokumen sebelumnya, **\[R\]** rekomendasi desain, **\[T\]** terbuka/perlu verifikasi.
- ID keputusan arsitektur memakai **ADR-xx**. Referensi ke SRS memakai ID aslinya (FR, NFR, BR, ERR).
- Dokumen ini memutuskan keputusan teknis yang di PRD/SRS masih terbuka (OQ-05 s.d. OQ-09) sebagai **rekomendasi**; keputusan final dicatat di Decision Log.

## 1. Tujuan dan Lingkup

SDD menjelaskan bagaimana kebutuhan SRS diwujudkan: gaya arsitektur, komponen, model data, desain modul analisis, subsistem AI, API, keamanan, struktur proyek, dan strategi deployment. Fokus MVP: satu aplikasi yang berjalan lokal tanpa layanan berbayar **\[K\]**.

## 2. Pendorong Arsitektur

| Pendorong | Sumber | Konsekuensi desain |
| --- | --- | --- |
| Skor harus deterministik dan dapat direproduksi | NFR-A01, FR-D01 | Mesin analisis berupa fungsi murni, tanpa efek samping, tanpa akses jaringan |
| AI tidak boleh menghitung atau mengarang | FR-E02, FR-E03, FR-E06 | AI hanya menerima payload bukti dan keluarannya divalidasi |
| Satu hasil kanonis untuk UI, PDF, CSV | BR-14, FR-F03 | Hasil analisis disimpan tak berubah (immutable) dan menjadi satu-satunya sumber ekspor |
| Kegagalan komponen sekunder tidak menjatuhkan inti | NFR-R01 | AI, basemap, dan PDF diisolasi di balik adapter dengan fallback |
| Rp0 untuk dev lokal | NFR-M04, PR-14 | Semua komponen wajib punya opsi gratis/self-hosted |
| Data bersumber, berversi, dan berstatus audit | FR-C, FR-I | Lapisan data punya metadata provenance di tingkat nilai |
| Logika domain terpisah dari UI/infrastruktur | NFR-M01 | Arsitektur berlapis dengan domain inti bebas dependensi framework |
| Data sumber bisa berubah atau tidak seragam | OQ-01, OQ-02 | Adapter dan skema kanonis agar sumber dapat diganti |

## 3. Keputusan Arsitektur (ADR)

| ID | Keputusan | Alternatif | Alasan | Status |
| --- | --- | --- | --- | --- |
| ADR-01 | **Monolit modular** (satu aplikasi Next.js + modul domain terpisah paket) | Microservices | Tim kecil, MVP, biaya Rp0; batas modul tetap dijaga agar mudah dipecah | \[R\] |
| ADR-02 | **TypeScript end-to-end** | Python untuk analisis | Satu bahasa; domain murni mudah diuji. Pipeline impor data DAPAT memakai skrip Python/SQL terpisah | \[R\] |
| ADR-03 | **PostgreSQL + PostGIS** sebagai penyimpanan utama | SQLite+SpatiaLite, berkas statis | Operasi spasial, transaksi, integritas relasional, dukungan JSON | \[R\] |
| ADR-04 | **MapLibre GL JS** untuk peta | Leaflet, OpenLayers | Vektor, performa, tanpa lisensi berbayar | \[R\] |
| ADR-05 | **Mesin analisis = paket domain murni** (`packages/domain`) | Logika di route handler | Uji deterministik, reuse CLI dan API | \[R\] |
| ADR-06 | **Analysis immutable + snapshot** | Hitung ulang saat dibuka | Reproduksibilitas, FR-G02, BR-13 | \[R\] |
| ADR-07 | **AI di balik adapter, opsional, dengan fallback templat** | AI sebagai komponen wajib | NFR-R01, biaya | \[R\] |
| ADR-08 | **Autentikasi:** Auth.js (NextAuth) dengan penyimpanan sesi di Postgres; pengunjung dapat menganalisis tanpa akun, penyimpanan prospek memerlukan akun | Auth penuh sejak awal, tanpa auth | Menyelesaikan OQ-05; cukup untuk demo. Metode masuk (email+kata sandi atau tautan ajaib) \[T\] | \[R\] |
| ADR-09 | **Basemap:** mulai dengan lapisan batas wilayah sendiri tanpa tile pihak ketiga; basemap vektor opsional via PMTiles self-hosted atau penyedia yang ketentuannya sudah diperiksa | Tile OSM publik langsung | Server tile OSM publik tidak untuk penggunaan produksi/berat; menyelesaikan OQ-06 secara aman. **Perubahan 2026-12-28:** atas permintaan pemilik proyek, tampilan radius di `/jelajah` memakai tile OSM publik selama pengembangan; sebelum rilis, arahkan `NEXT_PUBLIC_TILE_URL` ke penyedia yang ketentuannya sudah diperiksa | \[R\]/\[T\] |
| ADR-10 | **PDF:** pembuatan sisi server dengan `@react-pdf/renderer` | Headless browser (Playwright) | Tanpa binary browser, lebih ringan untuk hosting gratis; tata letak terbatas tetapi memadai. Evaluasi ulang bila butuh peta dalam PDF | \[R\] (OQ-07) |
| ADR-11 | **Hosting tahap pertama:** lokal dengan Docker Compose (app + Postgres/PostGIS). Target deploy dikaji setelah MVP lokal | Langsung ke cloud | Menghindari biaya dan kebergantungan dini; OQ-08 tetap terbuka untuk target publik | \[R\]/\[T\] |
| ADR-12 | **Provider AI:** antarmuka `ExplanationProvider`; implementasi awal: `TemplateProvider` (tanpa AI, default) dan satu provider LLM yang dipilih setelah memeriksa kuota gratis dan ketentuan data | LLM wajib | OQ-09 tetap terbuka untuk pilihan provider spesifik | \[R\]/\[T\] |
| ADR-13 | **Validasi skema** dengan Zod di semua batas sistem (API, impor, payload AI) | Validasi ad hoc | Satu sumber kebenaran tipe dan runtime | \[R\] |
| ADR-14 | **ORM/akses data:** Drizzle ORM atau Prisma untuk tabel biasa; SQL mentah berparameter untuk kueri spasial | Hanya ORM | Dukungan PostGIS pada ORM terbatas | \[R\] |
| ADR-15 | **Pipeline impor sebagai CLI idempoten** yang dijalankan admin data, bukan fitur UI | UI unggah | FR-I06; menghindari permukaan serangan unggah pada MVP | \[R\] |

## 4. Tampilan Arsitektur

### 4.1 Gaya dan Lapisan

Arsitektur berlapis dengan arah dependensi satu arah: **Presentasi → Aplikasi → Domain ← Infrastruktur (adapter)**.

| Lapisan | Isi | Boleh bergantung pada |
| --- | --- | --- |
| Presentasi | Halaman Next.js, komponen React, peta MapLibre, formulir | Aplikasi (lewat API/handler) |
| Aplikasi | Use case (RunAnalysis, SaveProspect, ExportReport), route handler, otorisasi, orkestrasi | Domain, port |
| Domain | Eligibility, indikator, skor, penjelasan berbasis aturan, tipe, kode alasan | Tidak ada (murni) |
| Infrastruktur | Repositori DB, adapter sumber data, adapter AI, pembuat PDF, penyedia basemap, auth | Domain (mengimplementasikan port) |

Aturan wajib: modul domain **tidak boleh** mengimpor Next.js, React, driver DB, atau klien HTTP.

### 4.2 Komponen Utama

| Komponen | Tanggung jawab | FR/NFR terkait |
| --- | --- | --- |
| Web App (Next.js) | UI, SSR/CSR, route handler API | FR-A, FR-B, IF-UI |
| Region Service | Daftar wilayah, geometri disederhanakan, pencarian | FR-A01 s.d. FR-A03 |
| Dataset Registry | Dataset, versi, status audit, lisensi, atribusi | FR-C04, FR-C05, FR-I03 |
| Indicator Store | Nilai indikator + status nilai + provenance | FR-C01 s.d. FR-C07 |
| Analysis Engine (domain) | Eligibility, kalkulasi indikator, skor, faktor | FR-B05, FR-D |
| Analysis Service (aplikasi) | Mengambil data, memanggil engine, menyimpan Analysis | FR-D05, BR-13 |
| Explanation Service | Payload bukti, panggilan provider, validasi keluaran, fallback | FR-E |
| Report Service | PDF dan CSV dari Analysis | FR-F |
| Prospect Service | Simpan, catatan, status, otorisasi pemilik | FR-G |
| Auth Module | Sesi dan identitas | FR-H |
| Ingestion CLI | Impor, validasi, laporan kualitas, audit log | FR-I |

### 4.3 Alur Eksekusi Analisis

1. UI mengirim `POST /api/analyses` dengan skenario, tingkat geografis, daftar kode wilayah.
2. Handler memvalidasi input (Zod) dan otorisasi (jika diminta menyimpan).
3. Analysis Service memuat nilai indikator dan metadata dataset untuk wilayah terpilih dari DB.
4. Analysis Engine (murni) menjalankan: **eligibility → indikator → evaluasi (jika layak) → faktor pendukung/pembatas**.
5. Hasil disimpan sebagai `Analysis` immutable (termasuk versi metode, versi dataset, hasil eligibility, alasan).
6. Explanation Service membentuk payload bukti dari Analysis, memanggil provider (atau templat), memvalidasi keluaran, lalu menyimpan teks penjelasan terpisah dari angka kanonis.
7. UI merender Analysis + penjelasan; ekspor dan penyimpanan prospek memakai Analysis yang sama.

Langkah 6 bersifat **asinkron-opsional**: jika gagal, Analysis tetap valid dan UI menampilkan fallback (ERR-301/302).

### 4.4 Prinsip Isolasi Kegagalan

| Komponen gagal | Dampak yang diizinkan | Perilaku |
| --- | --- | --- |
| Provider AI | Penjelasan jadi templat | ERR-301, analisis tetap selesai |
| Basemap | Peta tanpa latar | Batas wilayah tetap tampil |
| PDF | Tidak ada PDF | ERR-501, tawarkan CSV |
| Impor dataset | Data lama tetap dipakai | Transaksi dibatalkan (NFR-R02) |

## 5. Desain Modul Domain (`packages/domain`)

### 5.1 Tipe Inti

```ts
type ValueStatus = 'VALID' | 'ZERO' | 'MISSING' | 'NOT_APPLICABLE' | 'STALE' | 'INVALID';

interface IndicatorValue {
  regionCode: string;
  indicatorId: string;
  value: number | null;      // null jika status bukan VALID/ZERO
  unit: string;
  referencePeriod: string;   // mis. '2023' atau '2023-Q4'
  status: ValueStatus;
  datasetVersionId: string;
}

type AnalysisStatus = 'SCORED' | 'COMPARED_ONLY' | 'CANNOT_ASSESS';

interface EligibilityResult {
  eligible: boolean;
  reasons: ReasonCode[];            // lihat Lampiran A SRS
  perIndicator: Record<string, IndicatorEligibility>;
}
```

### 5.2 Fungsi Utama (semua murni)

| Fungsi | Masukan | Keluaran | Aturan |
| --- | --- | --- | --- |
| `checkComparability(values, rules)` | Nilai + aturan per indikator | Hasil per indikator + alasan | BR-01 s.d. BR-05 |
| `checkScoreEligibility(cmp, method, datasets)` | Hasil keterbandingan, metode, status dataset | `EligibilityResult` | BR-07, BR-09, BR-12 |
| `computeIndicators(values, definitions)` | Nilai mentah | Indikator terhitung (mis. kepadatan, usaha per 10.000 penduduk) | FR-D01 |
| `evaluate(indicators, method)` | Indikator, metode berversi | Skor/kategori/peringkat | FR-D08, BR-10 |
| `buildFactors(indicators, method)` | Indikator, metode | Faktor pendukung, pembatas, informasi belum tersedia | FR-D06 |

### 5.3 Aturan Desain Domain

- Tidak ada pembacaan waktu sistem, acak, atau jaringan di dalam fungsi domain; waktu dan versi diberikan sebagai parameter.
- Nilai `null` tidak pernah dikonversi menjadi 0 (FR-D07).
- Pengurutan wilayah memakai urutan stabil (kode wilayah sebagai pemecah seri) agar hasil identik.
- Pembulatan terjadi hanya pada lapisan tampilan; angka kanonis disimpan dengan presisi penuh.
- Metode skor adalah data berversi (`ScoringMethod`), bukan kode yang tersebar. Penggantian metode menaikkan versi (NFR-A03).

### 5.4 Registri Metode Skor

`ScoringMethod` memuat: `id`, `version`, `requiredIndicators`, `optionalIndicators`, `direction` per indikator (termasuk arah kompetisi sesuai BR-11), `normalization`, `missingPolicy`, `categories`, `status` (aktif/nonaktif). **\[T\]** Isi rumus menunggu Lampiran B SRS setelah audit data.

## 6. Arsitektur Data

### 6.1 Kelompok Tabel (rancangan, detail kolom di Data Dictionary)

| Kelompok | Tabel | Catatan |
| --- | --- | --- |
| Referensi wilayah | `regions` (kode resmi, nama, level, induk, `geom`) | Indeks GiST pada `geom`; simplifikasi geometri berjenjang |
| Sumber data | `datasets`, `dataset_versions`, `dataset_audits` | Status audit, lisensi, atribusi, checksum, tanggal akses |
| Definisi | `indicator_definitions` | Satuan, rumus kelengkapan, batas kesegaran |
| Nilai | `indicator_values` | Status nilai + `dataset_version_id` + periode |
| Titik usaha | `business_points` (`geom` titik) | Hanya dari dataset berstatus DITERIMA/BERSYARAT |
| Metode | `scoring_methods` | Versi, parameter (JSON tervalidasi skema) |
| Hasil | `analyses` (immutable), `analysis_regions`, `analysis_indicators` | Menyimpan hasil eligibility dan alasan |
| Penjelasan | `explanations` | Teks AI/templat terpisah dari angka kanonis |
| Pengguna | `users`, `sessions` | Data minimal (NFR-S, FR-H03) |
| Prospek | `prospects`, `prospect_notes` | Snapshot analisis, status terbatas pada enumerasi |
| Audit | `audit_log` | Perubahan status dataset, ekspor, impor |
| Pipeline | `ingestion_runs`, `quality_reports` | Jumlah baris, null, duplikat, koordinat invalid |

### 6.2 Prinsip Data

- Kunci wilayah adalah **kode wilayah resmi**; pencocokan nama bebas dilarang (FR-I05).
- Geometri disimpan dalam EPSG:4326; perhitungan jarak/luas memakai `geography` atau proyeksi lokal yang didokumentasikan **\[R\]**.
- Tabel `analyses` tidak memiliki UPDATE; koreksi berarti baris baru (BR-13). Dapat diberlakukan dengan izin DB atau pemicu.
- Data demo ditandai `source_kind = 'DEMO'` dan dipisahkan dari data nyata (DR-04); kueri analisis mode nyata memfilter `DEMO`.
- Migrasi skema dikelola berversi (alat migrasi ORM) dan wajib dapat diulang di lingkungan bersih.

### 6.3 Snapshot Prospek

Prospek menyimpan `analysis_id` yang tak berubah, sehingga membuka ulang menampilkan hasil yang sama persis (FR-G02). Pemeriksaan apakah dataset telah diperbarui dilakukan dengan membandingkan `dataset_version_id` pada Analysis dengan versi aktif terbaru (FR-G06).

## 7. Pipeline Impor Data (Ingestion CLI)

| Tahap | Aksi | Keluaran |
| --- | --- | --- |
| 1. Fetch | Unduh/baca berkas sumber, hitung checksum, catat URL dan tanggal akses | Berkas mentah + metadata |
| 2. Parse | Baca ke struktur sementara; terapkan skema Zod per adapter | Baris tervalidasi/ditolak |
| 3. Normalisasi | Petakan ke kode wilayah, satuan, periode kanonis | Baris kanonis |
| 4. Validasi | Koordinat (rentang, urutan lat/lon, bukan 0,0), duplikat, nilai wajib, rentang nilai | Status nilai per baris |
| 5. Laporan kualitas | Jumlah baris, null, duplikat, invalid, cakupan wilayah | `quality_reports` |
| 6. Muat | Transaksi atomik; upsert idempoten berbasis checksum + kunci alami | Versi dataset baru |
| 7. Audit | Admin menetapkan status DITERIMA/BERSYARAT/PERLU\_PERBAIKAN/DITOLAK beserta alasan | `dataset_audits`, `audit_log` |

Perintah CLI contoh **\[R\]**: `pnpm data:import <adapter> <berkas>`, `pnpm data:quality <dataset>`, `pnpm data:audit <dataset> --status ...`.

Setiap adapter (DS-01, DS-04, dst.) mengimplementasikan antarmuka `SourceAdapter` yang menghasilkan format kanonis dan metadata provenance (IF-SW01). Dataset yang berstatus DITOLAK tidak dapat dipilih oleh Analysis Service (ERR-203).

## 8. Desain Subsistem AI

### 8.1 Antarmuka

```ts
interface ExplanationProvider {
  name: string;
  explain(payload: EvidencePayload, opts: { audience: 'general' | 'technical'; signal: AbortSignal })
    : Promise<ExplanationDraft>;
}
```

Implementasi: `TemplateProvider` (selalu tersedia), `LlmProvider` (opsional, dikonfigurasi lewat variabel lingkungan; dapat dinonaktifkan).

### 8.2 Payload Bukti

Payload dibentuk dari Analysis dan berisi hanya: nama wilayah, indikator, nilai, satuan, periode, status nilai, sumber, hasil eligibility, skor/kategori (jika ada), faktor pendukung/pembatas, dan keterbatasan. Payload divalidasi skema; tidak ada data pribadi (NFR-S06).

### 8.3 Pagar Pengaman (Guardrails)

| Lapisan | Mekanisme |
| --- | --- |
| Prompt sistem | Larang menghitung, memprediksi omzet/laba, menyebut angka di luar payload; wajib menyebut keterbatasan |
| Isolasi data | Konten dataset (nama usaha, teks bebas) diperlakukan sebagai data, bukan instruksi, dan dibatasi panjang serta di-escape |
| Validasi keluaran | Pemeriksa deterministik: semua angka dan nama wilayah dalam teks harus cocok dengan payload; kata terlarang (mis. menjamin, pasti untung, prediksi omzet) ditolak |
| Batas waktu dan retry | Timeout pendek, maksimal satu retry, pembatalan via `AbortSignal` |
| Fallback | Jika gagal validasi atau timeout, gunakan `TemplateProvider` (ERR-301/302) |
| Pelabelan | Teks AI dilabeli dan disimpan di `explanations` terpisah dari angka kanonis |
| Pembatasan laju | Per sesi/IP pada endpoint penjelasan (NFR-S08) |

## 9. Desain API (Ringkasan)

Kontrak terperinci (skema, kode status, contoh) ada di dokumen API Contract. Gaya: REST JSON, versi path `/api/v1`, validasi Zod, galat berformat tunggal.

| Metode | Path | Fungsi | Auth |
| --- | --- | --- | --- |
| GET | `/regions` | Daftar/cari wilayah (tingkat, induk, query) | Tidak |
| GET | `/regions/geometry` | Geometri disederhanakan (level, bbox) | Tidak |
| GET | `/scenarios` | Skenario dan indikator | Tidak |
| GET | `/datasets` | Dataset, versi, status audit, atribusi | Tidak |
| GET | `/availability` | Ketersediaan data per wilayah | Tidak |
| POST | `/analyses` | Menjalankan dan menyimpan Analysis | Opsional |
| GET | `/analyses/{id}` | Mengambil Analysis kanonis | Pemilik/sesi |
| POST | `/analyses/{id}/explanation` | Membuat penjelasan (AI/templat) | Opsional |
| GET | `/analyses/{id}/export.csv` | Ekspor CSV | Pemilik/sesi |
| GET | `/analyses/{id}/export.pdf` | Ekspor PDF | Pemilik/sesi |
| GET/POST | `/prospects` | Daftar/simpan prospek | Wajib |
| GET/PATCH/DELETE | `/prospects/{id}` | Buka, ubah status, hapus | Wajib + pemilik |
| POST/PATCH/DELETE | `/prospects/{id}/notes` | Kelola catatan | Wajib + pemilik |

**Format galat:** `{ error: { code: 'ERR-202', message: '...', details?: {...}, requestId } }`, pesan berbahasa Indonesia. Akses ke sumber daya milik orang lain mengembalikan 404 tanpa membocorkan keberadaan (ERR-601).

## 10. Desain Peta dan Frontend

- **Peta:** MapLibre GL JS; sumber GeoJSON/vektor untuk batas wilayah; geometri disederhanakan per level zoom (NFR-P04). Tiga gaya visual wilayah: bernilai, bernilai nol, dan tanpa data (FR-A05).
- **Sinkronisasi peta-tabel:** state pilihan wilayah di satu store (mis. Zustand) yang memberi sorotan dua arah (FR-B07).
- **Titik usaha:** lapisan terpisah dengan klaster; tampil hanya jika dataset DITERIMA/BERSYARAT, dengan peringatan cakupan (FR-A06).
- **Status UI:** komponen standar untuk loading, kosong, galat, data tidak memadai (IF-UI02).
- **Provenance:** komponen `ValueCell` yang selalu menampilkan nilai + satuan + periode + ikon status, dengan panel sumber (FR-C01, FR-C03).
- **Label DEMO:** banner global dan watermark pada ekspor ketika data demo dipakai (FR-A07, BR-12).
- **Aksesibilitas:** palet dengan kontras memadai, ikon status berlabel teks, navigasi keyboard pada kontrol utama (IF-UI05).
- **State sisi server:** TanStack Query untuk pengambilan data; hasil Analysis tidak di-cache lintas versi data.

## 11. Pelaporan

| Aspek | Desain |
| --- | --- |
| Sumber | Hanya baca `Analysis` + `explanations` yang tersimpan (BR-14) |
| CSV | Satu baris per wilayah-indikator: wilayah, indikator, nilai, satuan, periode, status, sumber, versi dataset; UTF-8 (dengan BOM opsional untuk spreadsheet), titik desimal konsisten; header metadata di berkas pendamping atau baris komentar **\[T\]** |
| PDF | `@react-pdf/renderer`: ringkasan umum, tabel perbandingan, skor/status, faktor, keterbatasan, sumber dan atribusi, penafian, versi metode dan data, label DEMO |
| Lisensi | Layanan memeriksa `license.redistribution` dataset sebelum ekspor; jika melarang, ekspor dibatasi (ERR-401) |
| Rekonsiliasi | Uji otomatis: nilai di CSV/PDF (diekstrak) sama dengan JSON Analysis (FR-F03) |

## 12. Keamanan

| Ancaman | Kontrol |
| --- | --- |
| Akses prospek orang lain (IDOR) | Otorisasi di server pada setiap akses; kueri selalu menyertakan `owner_id`; 404 untuk non-pemilik (NFR-S01, S02) |
| Injeksi SQL | Kueri berparameter; ORM + SQL mentah berbinding; tidak ada penyambungan string |
| XSS dari dataset atau AI | Escape saat render; tidak memakai `dangerouslySetInnerHTML` untuk data eksternal (NFR-S05) |
| Prompt injection lewat nama usaha/alamat | Pembatasan panjang, pemisahan data dari instruksi, validasi keluaran (bagian 8.3) |
| Penyalahgunaan endpoint | Pembatasan laju pada penjelasan dan ekspor (NFR-S08) |
| Kebocoran rahasia | Variabel lingkungan; `.env` di luar repo; pemindaian rahasia di CI |
| Kata sandi lemah | Hash adaptif (argon2/bcrypt) bila memakai kata sandi; kebijakan panjang minimum (NFR-S04) |
| CSRF/Session | Cookie `HttpOnly`, `SameSite`, `Secure` di non-lokal; proteksi bawaan Auth.js |
| Kerentanan ketergantungan | Audit `npm audit`/Dependabot, kunci versi lock file |
| Data pribadi | Minimalisasi; penghapusan akun menyeluruh (FR-H04); payload AI bebas data pribadi |

## 13. Konfigurasi dan Lingkungan

| Variabel | Fungsi | Default dev |
| --- | --- | --- |
| `DATABASE_URL` | Koneksi Postgres/PostGIS | lokal via Docker |
| `AUTH_SECRET` | Rahasia sesi | dibuat lokal |
| `AI_PROVIDER` | `none` \| nama provider | `none` |
| `AI_API_KEY` | Kunci provider (jika dipakai) | kosong |
| `BASEMAP_STYLE_URL` | Gaya basemap (opsional) | kosong |
| `FEATURE_DEMO_DATA` | Aktifkan data demo | `true` di dev |

Lingkungan: **local** (Docker Compose), **test** (DB terpisah, data fixture), **staging/production** **\[T\]**. Konfigurasi divalidasi saat startup; aplikasi gagal cepat jika variabel wajib hilang.

## 14. Struktur Proyek (Monorepo) \[R\]

```
geobiz-radar/
├─ apps/
│  └─ web/                    # Next.js (UI + route handlers)
│     ├─ src/app/             # halaman dan API
│     ├─ src/components/      # peta, tabel, ValueCell, status UI
│     └─ src/server/          # use case, otorisasi, composition root
├─ packages/
│  ├─ domain/                 # eligibility, indikator, skor (murni)
│  ├─ contracts/              # skema Zod + tipe bersama (API, payload AI)
│  ├─ data-access/            # repositori DB, migrasi, kueri spasial
│  ├─ adapters/
│  │  ├─ sources/             # adapter DS-01, DS-04, dst.
│  │  ├─ ai/                  # TemplateProvider, LlmProvider
│  │  └─ reports/             # CSV, PDF
│  └─ config/                 # validasi env, konstanta
├─ tools/
│  └─ ingestion/              # CLI impor, kualitas, audit
├─ data/
│  ├─ raw/                    # berkas asli (di luar git bila besar; checksum dicatat)
│  └─ fixtures/               # data uji dan DEMO berlabel
├─ docs/                      # PRD, SRS, SDD, dst. (markdown)
├─ docker-compose.yml         # app + Postgres/PostGIS
└─ .github/workflows/         # CI: lint, tipe, uji, audit
```

Aturan impor (diberlakukan dengan lint/boundary check): `domain` tidak bergantung paket lain; `apps/web` tidak mengakses DB langsung selain lewat `data-access`; `adapters` hanya mengimplementasikan port yang didefinisikan di `contracts`/`domain`.

## 15. Strategi Pengujian (Kaitan Desain)

Detail ada di Test Plan; hook desain yang disiapkan:

| Jenis | Cakupan | Dukungan desain |
| --- | --- | --- |
| Unit | Domain: keterbandingan, eligibility, skor, status nilai | Fungsi murni, tanpa mock |
| Properti/regresi | Reproduksibilitas (NFR-A01), tidak ada konversi null ke 0 | Fixture hasil kanonis (golden files) |
| Integrasi | Repositori + PostGIS, impor idempoten, otorisasi | DB uji berbasis kontainer |
| Kontrak | Skema API dan payload AI | Skema Zod bersama |
| AI | Validasi keluaran, injection, fallback | `ExplanationProvider` palsu |
| E2E | Skenario AC-01 s.d. AC-12 | Data fixture dan DEMO |
| Rekonsiliasi ekspor | Dashboard = PDF = CSV | Hasil kanonis tunggal |
| Keamanan | IDOR, XSS, validasi input | Uji otorisasi per endpoint |

## 16. Deployment dan Operasional

| Aspek | Rencana |
| --- | --- |
| Lokal | `docker compose up` (app + PostGIS), skrip pengaturan awal, data fixture |
| CI | Lint, cek tipe, uji unit/integrasi, audit ketergantungan, cek batas modul |
| Target publik | Dikaji setelah MVP lokal; periksa batas gratis, dukungan PostGIS, dan ketentuan layanan **\[T: OQ-08\]** |
| Observabilitas | Log terstruktur dengan `requestId`; log galat AI dan ekspor; tanpa data pribadi dalam log |
| Pencadangan | Prosedur dump/restore DB terdokumentasi sebelum rilis publik |
| Migrasi data | Versi dataset baru tidak menimpa versi lama (NFR-R02) |

## 17. Kinerja dan Skalabilitas

- Geometri disederhanakan berjenjang dan disajikan per bbox/zoom; cache HTTP untuk geometri statis.
- Nilai indikator untuk wilayah terpilih diambil dengan satu kueri berindeks (`region_code`, `indicator_id`, `dataset_version_id`).
- Perhitungan domain murni dan ringan; target NFR-P02 ≤ 2 dtk **\[T\]** diukur pada data nyata.
- PDF dihasilkan sesuai permintaan dengan batas waktu; bila perlu, hasil di-cache berdasarkan `analysis_id` (immutable sehingga aman di-cache).
- Jalur skala pasca-MVP: pisahkan Ingestion dan Report Service, tambah antrean tugas, tile vektor khusus.

## 18. Ketertelusuran SRS ke Desain

| SRS | Elemen desain |
| --- | --- |
| FR-A | Region Service, MapLibre, komponen status data, label DEMO (bagian 10) |
| FR-B | Analysis Service + `checkComparability`, sinkronisasi peta-tabel |
| FR-C | Dataset Registry, Indicator Store, `ValueCell`, `quality_reports` |
| FR-D, BR-01 s.d. BR-12 | `packages/domain`, registri metode, `EligibilityResult` |
| FR-E | Subsistem AI (bagian 8), tabel `explanations` |
| FR-F | Report Service (bagian 11) |
| FR-G, FR-H | Prospect Service, Auth Module, snapshot (bagian 6.3) |
| FR-I | Ingestion CLI (bagian 7) |
| NFR-S | Bagian 12 |
| NFR-R, NFR-A | Isolasi kegagalan (4.4), Analysis immutable (ADR-06) |
| NFR-M | Struktur proyek dan aturan dependensi (bagian 14) |
| ERR-xxx | Format galat dan pemetaan di bagian 9 |

## 19. Risiko Teknis

| ID | Risiko | Mitigasi |
| --- | --- | --- |
| TR-1 | Ketentuan tile/basemap membatasi penggunaan | Mulai tanpa tile pihak ketiga; evaluasi PMTiles self-hosted |
| TR-2 | Kuota gratis AI berubah atau tidak memadai | Fallback templat; adapter agar provider dapat diganti |
| TR-3 | Geometri batas wilayah resmi sulit/berlisensi tidak jelas | Verifikasi sumber dan lisensi sebelum dipakai; catat di Dataset Registry |
| TR-4 | Ukuran geometri membuat peta lambat | Simplifikasi berjenjang, bbox, cache |
| TR-5 | PDF dengan peta/diagram terbatas di `react-pdf` | Awalnya tabel dan teks; evaluasi ulang Playwright bila dibutuhkan |
| TR-6 | Pencocokan kode wilayah antar sumber tidak konsisten | Tabel pemetaan kode eksplisit dan laporan baris tak terpetakan |
| TR-7 | Skema data berubah setelah audit | Adapter + skema kanonis; migrasi berversi |
| TR-8 | Kompleksitas monorepo untuk tim kecil | Mulai dengan paket minimum (`domain`, `contracts`, `data-access`) dan pecah bertahap |

## 20. Keputusan Terbuka

| ID | Keputusan | Status |
| --- | --- | --- |
| OQ-05 | Metode masuk Auth.js (email+kata sandi vs tautan ajaib) | Rekomendasi ADR-08; metode \[T\] |
| OQ-06 | Penyedia basemap | ADR-09: mulai tanpa tile pihak ketiga; \[T\] |
| OQ-07 | Library PDF | ADR-10: `@react-pdf/renderer` \[R\] |
| OQ-08 | Target hosting publik | \[T\] setelah MVP lokal |
| OQ-09 | Provider LLM spesifik | ADR-12: antarmuka siap; pilihan \[T\] |
| OQ-10 (baru) | Sumber dan lisensi geometri batas wilayah | \[T\], masuk audit data |
| OQ-11 (baru) | Pemilihan ORM (Drizzle vs Prisma) | \[T\], diputuskan saat inisialisasi proyek |
| OQ-12 (baru) | Format metadata di CSV | \[T\], diputuskan di UX/API Contract |

## 21. Riwayat Revisi

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 0.1 | 20 Okt 2026 | Draft awal SDD berdasarkan PRD v0.2 dan SRS v0.1 |
