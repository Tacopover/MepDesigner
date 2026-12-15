import type { LocalizedText } from '../i18n';
import type { ConceptChoices, ProjectInputs, Quantities, QuantityId } from '../model/types';

export interface CalcInput {
  inputs: ProjectInputs;
  choices: ConceptChoices;
  overrides: Partial<Record<QuantityId, number>>;
  /** Number of regular (office) floors. */
  floorCount: number;
  sectionCount: number;
}

/**
 * A country standard: the calculation rules (and later: regulations) for one country.
 * Swap the standard to change how capacities and space claims are derived.
 */
export interface CountryStandard {
  id: string;
  name: LocalizedText;
  calculate(input: CalcInput): Quantities;
}
