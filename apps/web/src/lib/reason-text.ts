import type { ReasonCode, ValueStatus } from '@geobiz/domain';

/** Teks untuk pengguna (UX Flow 8.1). Hindari istilah teknis; sertakan langkah berikutnya. */
export const REASON_TEXT: Record<ReasonCode, { text: string; action: string }> = {
  PERIODE_BERBEDA: {
    text: 'Periode data antarwilayah berbeda, sehingga tidak adil dibandingkan.',
    action: 'Lihat periode tiap wilayah di tabel, atau ganti wilayah.',
  },
  TINGKAT_BERBEDA: {
    text: 'Wilayah yang dipilih berada pada tingkat berbeda.',
    action: 'Pilih wilayah pada satu tingkat saja.',
  },
  DEFINISI_BERBEDA: {
    text: 'Indikator ini didefinisikan berbeda antarsumber.',
    action: 'Periksa definisi dan satuan pada bagian sumber data.',
  },
  SUMBER_BERBEDA: {
    text: 'Data wilayah berasal dari sumber yang tidak sebanding.',
    action: 'Lihat daftar sumber di bagian sumber data.',
  },
  NILAI_TIDAK_LENGKAP: {
    text: 'Ada wilayah yang datanya tidak tersedia untuk indikator utama.',
    action: 'Ganti wilayah, atau lihat data yang tersedia dengan mode semua data.',
  },
  INDIKATOR_STALE: {
    text: 'Sebagian data sudah terlalu lama untuk dinilai.',
    action: 'Periksa tahun data pada tabel.',
  },
  DATASET_TIDAK_LOLOS_AUDIT: {
    text: 'Ada sumber data yang belum lolos pemeriksaan kualitas.',
    action: 'Lihat status audit pada bagian sumber data.',
  },
  KELENGKAPAN_DI_BAWAH_AMBANG: {
    text: 'Kelengkapan data belum memenuhi syarat penilaian.',
    action: 'Periksa kelengkapan per indikator.',
  },
  WILAYAH_KURANG_DARI_DUA: {
    text: 'Perbandingan memerlukan minimal dua wilayah.',
    action: 'Tambahkan wilayah.',
  },
  METODE_TIDAK_AKTIF: {
    text: 'Metode penilaian belum aktif. Rumusnya masih disusun dan belum disetujui.',
    action: 'Gunakan perbandingan indikator di bawah sebagai bahan awal.',
  },
  DATA_DEMO: {
    text: 'Ini data contoh, bukan hasil analisis bisnis.',
    action: 'Gunakan data nyata yang sudah diaudit bila tersedia.',
  },
};

export const STATUS_LABEL: Record<ValueStatus, string> = {
  VALID: 'Tersedia',
  ZERO: 'Nol (sah)',
  MISSING: 'Tidak tersedia',
  NOT_APPLICABLE: 'Tidak berlaku',
  STALE: 'Kedaluwarsa',
  INVALID: 'Tidak valid',
};

export const AUDIT_LABEL: Record<string, string> = {
  PENDING: 'Belum diaudit',
  ACCEPTED: 'Diterima',
  CONDITIONAL: 'Bersyarat',
  NEEDS_FIX: 'Perlu perbaikan',
  REJECTED: 'Ditolak',
};

export const GEO_LEVEL_LABEL: Record<string, string> = {
  PROVINCE: 'Provinsi',
  REGENCY_CITY: 'Kabupaten/kota',
  DISTRICT: 'Kecamatan',
  VILLAGE: 'Desa/kelurahan',
};
