import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { IndicatorValue } from '@geobiz/domain';
import type { StoredAnalysis } from './store';

/**
 * Pembuat PDF (SRS FR-F01, ADR-10). Isi PDF diturunkan dari satu Analysis kanonis yang
 * sama dengan dashboard dan CSV (BR-14, FR-F03).
 */

const styles = StyleSheet.create({
  page: { padding: 36, fontSize: 9, fontFamily: 'Helvetica', color: '#18222c' },
  h1: { fontSize: 18, marginBottom: 4, fontFamily: 'Helvetica-Bold' },
  h2: { fontSize: 12, marginTop: 14, marginBottom: 6, fontFamily: 'Helvetica-Bold', color: '#26356b' },
  p: { marginBottom: 6, lineHeight: 1.4 },
  small: { fontSize: 8, color: '#566470', marginBottom: 4 },
  demo: {
    fontSize: 9,
    backgroundColor: '#f7ecc8',
    borderColor: '#e1a91a',
    borderWidth: 1,
    padding: 6,
    marginBottom: 10,
  },
  banner: {
    fontSize: 9,
    borderLeftWidth: 4,
    borderLeftColor: '#e1a91a',
    backgroundColor: '#fdf8e8',
    padding: 8,
    marginBottom: 10,
  },
  bannerScored: { borderLeftColor: '#3a6b47', backgroundColor: '#f0f6f1' },
  table: { borderWidth: 1, borderColor: '#c6cfc5', marginBottom: 10 },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#e2e7e1' },
  rowHead: { flexDirection: 'row', backgroundColor: '#e4eae3', borderBottomWidth: 1, borderBottomColor: '#c6cfc5' },
  cellHead: { flex: 1.4, padding: 4, fontFamily: 'Helvetica-Bold', fontSize: 8 },
  cell: { flex: 1, padding: 4, fontSize: 8 },
  cellMissing: { flex: 1, padding: 4, fontSize: 8, color: '#566470' },
});

const STATUS_TEXT: Record<string, string> = {
  VALID: 'Tersedia',
  ZERO: 'Nol (sah)',
  MISSING: 'Tidak tersedia',
  NOT_APPLICABLE: 'Tidak berlaku',
  STALE: 'Kedaluwarsa',
  INVALID: 'Tidak valid',
};

function cellText(cell: IndicatorValue | undefined, unit: string): { text: string; missing: boolean } {
  if (!cell) return { text: 'Tidak tersedia', missing: true };
  if (cell.value === null || (cell.status !== 'VALID' && cell.status !== 'ZERO')) {
    return { text: `${STATUS_TEXT[cell.status] ?? cell.status}`, missing: true };
  }
  const value = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(cell.value);
  return { text: `${value} ${unit} (${cell.referencePeriod})`, missing: false };
}

export function AnalysisPdf({ entry }: { entry: StoredAnalysis }) {
  const { result } = entry;
  const created = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' }).format(
    new Date(entry.createdAt),
  );

  return (
    <Document title="GeoBiz Radar - Hasil Analisis" author="GeoBiz Radar">
      <Page size="A4" style={styles.page}>
        <Text style={styles.h1}>Hasil Analisis GeoBiz Radar</Text>
        <Text style={styles.small}>
          Skenario kafe dan restoran | dibuat {created} | metode{' '}
          {result.method ? `${result.method.id} v${result.method.version}` : 'belum aktif'} | sidik masukan{' '}
          {result.inputHash}
        </Text>

        {result.isDemo ? (
          <View style={styles.demo}>
            <Text>DATA CONTOH (DEMO). Seluruh angka di dokumen ini fiktif dan bukan hasil analisis
            bisnis.</Text>
          </View>
        ) : null}

        <View style={[styles.banner, result.status === 'SCORED' ? styles.bannerScored : {}]}>
          <Text>
            {result.status === 'SCORED'
              ? 'Skor tersedia dan dihitung dengan metode di atas.'
              : result.status === 'COMPARED_ONLY'
                ? 'Data dapat dibandingkan, tetapi skor belum ditampilkan.'
                : 'Tidak dapat dinilai. Skor dan peringkat sengaja tidak ditampilkan agar tidak menyesatkan.'}
          </Text>
        </View>

        <Text style={styles.h2}>Wilayah dibandingkan</Text>
        <Text style={styles.p}>{result.regions.map((r) => r.name).join(', ')}</Text>

        {result.status === 'SCORED' && result.scores ? (
          <>
            <Text style={styles.h2}>Skor</Text>
            <View style={styles.table}>
              <View style={styles.rowHead}>
                <Text style={styles.cellHead}>Wilayah</Text>
                <Text style={styles.cellHead}>Skor</Text>
                <Text style={styles.cellHead}>Kategori</Text>
                <Text style={styles.cellHead}>Peringkat</Text>
              </View>
              {result.scores.map((s) => (
                <View key={s.regionCode} style={styles.row}>
                  <Text style={styles.cell}>
                    {result.regions.find((r) => r.code === s.regionCode)?.name ?? s.regionCode}
                  </Text>
                  <Text style={styles.cell}>{s.score}</Text>
                  <Text style={styles.cell}>{s.category}</Text>
                  <Text style={styles.cell}>{s.rank}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        <Text style={styles.h2}>Perbandingan indikator</Text>
        <View style={styles.table}>
          <View style={styles.rowHead}>
            <Text style={styles.cellHead}>Indikator</Text>
            {result.regions.map((r) => (
              <Text key={r.code} style={styles.cellHead}>
                {r.name}
              </Text>
            ))}
          </View>
          {result.indicators.map((ind) => (
            <View key={ind.id} style={styles.row}>
              <Text style={styles.cellHead}>
                {ind.nameId} ({ind.unit})
              </Text>
              {result.regions.map((r) => {
                const cell = result.cells.find((c) => c.regionCode === r.code && c.indicatorId === ind.id);
                const t = cellText(cell, ind.unit);
                return (
                  <Text key={r.code} style={t.missing ? styles.cellMissing : styles.cell}>
                    {t.text}
                  </Text>
                );
              })}
            </View>
          ))}
        </View>

        <Text style={styles.h2}>Sumber data</Text>
        {result.datasets.map((d) => (
          <View key={d.code}>
            <Text style={styles.p}>
              <Text style={{ fontFamily: 'Helvetica-Bold' }}>{d.title}</Text> ({d.code}) - {d.publisher}.
              Periode referensi {d.referencePeriod}, diakses {d.accessedAt}. Status audit {d.auditStatus}.
              Lisensi: {d.license}. Atribusi: {d.attribution}.
            </Text>
          </View>
        ))}

        <Text style={styles.h2}>Penafian</Text>
        <Text style={styles.p}>
          Skor, bila tersedia, adalah alat penyaringan awal berdasarkan data publik yang
          tersedia. Skor bukan prediksi omzet, keuntungan, atau keberhasilan usaha. Lakukan survei
          lapangan sebelum mengambil keputusan.
        </Text>
      </Page>
    </Document>
  );
}
