/** Format angka locale Indonesia. Presisi dibatasi agar tidak menyiratkan ketepatan berlebih (IF-UI04). */
export function formatNumber(value: number): string {
  const digits = Math.abs(value) >= 100 ? 0 : 1;
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: digits }).format(value);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' }).format(
    new Date(iso),
  );
}
