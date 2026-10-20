import { fail } from '../../../../../../lib/api';
import { analysisToCsv } from '../../../../../../lib/csv';
import { getAnalysis } from '../../../../../../lib/store';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const entry = getAnalysis(id);
  if (!entry) return fail('ERR-404', 'Analisis tidak ditemukan.', 404);
  return new Response(analysisToCsv(entry), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="geobiz-analisis-${id.slice(0, 8)}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
