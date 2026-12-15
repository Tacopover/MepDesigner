import type { CountryStandard } from './types';
import { NL_STANDARD } from './nl/calculate';

export type { CalcInput, CountryStandard } from './types';
export { NL_PLACEHOLDERS } from './nl/placeholders';

const REGISTRY: Record<string, CountryStandard> = { nl: NL_STANDARD };

export function getStandard(id: string): CountryStandard {
  const s = REGISTRY[id];
  if (!s) throw new Error(`Unknown country standard: ${id}`);
  return s;
}
