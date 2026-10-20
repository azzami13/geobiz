import { NextResponse } from 'next/server';
import { SCENARIOS } from '@geobiz/contracts';
import { repo } from '../../../../lib/repo';

/** Skenario analisis beserta indikator yang dipakai (SRS FR-B01). */
export async function GET() {
  const scenarios = [];
  for (const scenario of SCENARIOS) {
    const definitions = await repo.listDefinitions(scenario);
    scenarios.push({
      id: scenario,
      name: 'Kafe dan restoran',
      indicators: definitions.map((d) => ({
        id: d.id,
        name: d.nameId,
        unit: d.unit,
        kind: d.kind,
        requiredForScoring: d.requiredForScoring,
        limitation: d.limitation ?? null,
      })),
    });
  }
  return NextResponse.json({ scenarios });
}
