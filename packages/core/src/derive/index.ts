import type { Project, Variant } from '../model/types';
import { getStandard } from '../standards';
import { evaluateRules } from '../content/nl-office/rules';
import { deriveSystems } from './systems';
import { deriveChains } from './chains';
import { deriveTopology } from './topology';
import type { DerivedConcept } from './types';

export function activeVariant(project: Project): Variant {
  return project.variants.find((v) => v.id === project.activeVariantId) ?? project.variants[0]!;
}

/** The single derivation step: project variant → everything every view needs. Pure. */
export function deriveConcept(project: Project, variant: Variant = activeVariant(project)): DerivedConcept {
  const standard = getStandard(project.standardId);
  const quantities = standard.calculate({
    inputs: project.inputs,
    choices: variant.choices,
    overrides: variant.overrides,
    floorCount: project.building.levels.filter((l) => l.kind === 'floor').length,
    sectionCount: project.building.sections.length,
  });
  const systems = deriveSystems({ building: project.building, choices: variant.choices, q: quantities });
  return {
    quantities,
    ...systems,
    chains: deriveChains(variant.choices, quantities),
    topology: deriveTopology(project.building, variant.choices, quantities, systems.plant),
    warnings: evaluateRules({ choices: variant.choices, quantities }),
  };
}

export * from './types';
