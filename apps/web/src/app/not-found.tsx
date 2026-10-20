import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <h1>Halaman tidak ditemukan</h1>
      <p>
        Analisis yang Anda cari tidak ada atau sudah tidak tersimpan. Versi ini menyimpan hasil
        sementara di memori, jadi hasil hilang saat server dimulai ulang.
      </p>
      <p>
        <Link className="btn" href="/analisis/baru">
          Jalankan analisis baru
        </Link>
      </p>
    </>
  );
}
