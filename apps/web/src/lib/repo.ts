import { InMemoryDemoRepository } from '@geobiz/data-access';
import type { DataRepository } from '@geobiz/data-access';

// Iterasi I-2: repositori demo di memori. Adapter Postgres/PostGIS menyusul (BL-024).
export const repo: DataRepository = new InMemoryDemoRepository();
