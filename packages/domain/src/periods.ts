/** Mengambil tahun dari periode referensi seperti '2023' atau '2023-Q4'. */
export function periodYear(period: string): number | null {
  const match = /^(\d{4})/.exec(period.trim());
  return match?.[1] ? Number(match[1]) : null;
}
