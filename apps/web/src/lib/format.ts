/** Format angka locale Indonesia. Presisi dibatasi agar tidak menyiratkan ketepatan berlebih (IF-UI04). */
export function formatNumber(value: number): string {
  const digits = Math.abs(value) >= 100 ? 0 : 1;
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: digits }).format(value);
}

/** Menulis satuan luas dengan pangkat; kode satuan pada data tetap `km2`. */
export function formatUnit(unit: string): string {
  return unit.replace('km2', 'km²');
}

/** Tanggal tanpa jam, misalnya tanggal akses dataset. */
export function formatDay(day: string): string {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(day),
  );
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' }).format(
    new Date(iso),
  );
}
