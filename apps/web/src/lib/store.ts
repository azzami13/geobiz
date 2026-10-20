import type { AnalysisRequest } from '@geobiz/contracts';
import type { AnalysisResult } from '@geobiz/domain';

export interface StoredAnalysis {
  id: string;
  createdAt: string;
  request: AnalysisRequest;
  result: AnalysisResult;
}

const MAX_ENTRIES = 500;
const g = globalThis as unknown as { __geobizStore?: Map<string, StoredAnalysis> };
const store = (g.__geobizStore ??= new Map<string, StoredAnalysis>());

/** Penyimpanan sementara (memori proses). Pengganti: tabel `analyses` immutable (BL-021). */
export function saveAnalysis(entry: StoredAnalysis): void {
  store.set(entry.id, entry);
  while (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest === undefined) break;
    store.delete(oldest);
  }
}

export function getAnalysis(id: string): StoredAnalysis | undefined {
  return store.get(id);
}
