export * from './types';
export { checkComparability, REASON_ORDER, sortReasons } from './comparability';
export { checkScoreEligibility, isMethodActive } from './eligibility';
export { computeIndicators } from './indicators';
export { runAnalysis } from './analysis';
export { activeMethod, currentMethod, listMethods } from './methods';
export {
  DRAFT_SCORING_METHOD,
  buildFactors,
  evaluate,
  methodFromSpec,
  methodSpec,
} from './scoring';
export type { ScoringMethodSpec } from './scoring';
export { fingerprint, stableStringify } from './hash';
export { periodYear } from './periods';
