import { createElement } from 'react';
import { fail } from '../../../../../../lib/api';
import { AnalysisPdf } from '../../../../../../lib/pdf';
import { getAnalysis } from '../../../../../../lib/store';

/**
 * Ekspor PDF dari Analysis kanonis (FR-F01). Bila pembuatan gagal, pesan galat
 * menawarkan CSV (ERR-501, NFR-R01).
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const entry = getAnalysis(id);
  if (!entry) return fail('ERR-404', 'Analisis tidak ditemukan.', 404);

  try {
    const { renderToBuffer } = await import('@react-pdf/renderer');
    const buffer = await renderToBuffer(
      createElement(AnalysisPdf, { entry }) as unknown as Parameters<typeof renderToBuffer>[0],
    );
    return new Response(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="geobiz-analisis-${id.slice(0, 8)}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Gagal membuat PDF', error);
    return fail(
      'ERR-501',
      'PDF belum dapat dibuat. Silakan unduh CSV sebagai gantinya.',
      500,
    );
  }
}
