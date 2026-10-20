import { MAX_REGIONS, MIN_REGIONS } from '@geobiz/contracts';
import type { AnalysisRequest } from '@geobiz/contracts';
import type { DataRepository } from '@geobiz/data-access';
import { runAnalysis } from '@geobiz/domain';
import { AppError } from './errors';
import { saveAnalysis } from './store';
import type { StoredAnalysis } from './store';

/** Use case: validasi permintaan, ambil data, jalankan domain, simpan hasil kanonis. */
export async function createAnalysis(
  repo: DataRepository,
  request: AnalysisRequest,
): Promise<StoredAnalysis> {
  const known = new Map((await repo.listRegions()).map((r) => [r.code, r]));

  const unknown = request.regionCodes.filter((code) => !known.has(code));
  if (unknown.length > 0) {
    throw new AppError('ERR-101', 'Ada wilayah yang tidak dikenal. Pilih wilayah dari daftar.', {
      unknown,
    });
  }
  if (request.regionCodes.length < MIN_REGIONS) {
    throw new AppError('ERR-102', `Pilih minimal ${MIN_REGIONS} wilayah untuk dibandingkan.`);
  }
  if (request.regionCodes.length > MAX_REGIONS) {
    throw new AppError('ERR-103', `Maksimal ${MAX_REGIONS} wilayah dalam satu analisis.`);
  }

  const regions = request.regionCodes.flatMap((code) => {
    const region = known.get(code);
    return region ? [region] : [];
  });

  const [definitions, datasets, values] = await Promise.all([
    repo.listDefinitions(request.scenario),
    repo.listDatasets(),
    repo.getValues(request.regionCodes),
  ]);

  const result = runAnalysis({
    scenario: request.scenario,
    regions,
    definitions,
    values,
    datasets,
    // Belum ada metode skor aktif: rumus menunggu persetujuan (G-2, Lampiran B SRS).
    method: null,
    asOfYear: new Date().getFullYear(),
  });

  const stored: StoredAnalysis = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    request,
    result,
  };
  saveAnalysis(stored);
  return stored;
}
