/**
 * Default office template: what the app opens on.
 * ⚠ PLACEHOLDER: building size, inputs and default concept to be confirmed by the product owner.
 */
import type { Building, ConceptChoices, Project, ProjectInputs } from '../../model/types';

export const DEFAULT_BUILDING: Building = {
  levels: [
    { id: 'B1', tag: 'B1', kind: 'basement', index: -1 },
    { id: 'L0', tag: '0', kind: 'floor', index: 0 },
    { id: 'L1', tag: '1', kind: 'floor', index: 1 },
    { id: 'L2', tag: '2', kind: 'floor', index: 2 },
    { id: 'L3', tag: '3', kind: 'floor', index: 3 },
    { id: 'L4', tag: '4', kind: 'floor', index: 4 },
    { id: 'RF', tag: 'R', kind: 'roof', index: 5 },
  ],
  sections: [
    { id: 'A', tag: 'A', share: 0.5 },
    { id: 'B', tag: 'B', share: 0.5 },
  ],
  cores: [
    {
      id: 'C1',
      afterSection: 0,
      shafts: [
        { id: 'S-air', use: 'air' },
        { id: 'S-hyd', use: 'hydronic' },
        { id: 'S-el', use: 'electrical' },
      ],
    },
  ],
};

export const DEFAULT_INPUTS: ProjectInputs = {
  grossFloorArea: 6000,
  occupants: 450,
};

/** A concept a Dutch consultant would recognise as a sensible starting point. */
export const DEFAULT_CHOICES: ConceptChoices = {
  ventilation: { system: 'balanced-hr', ahuPlacement: 'central-roof' },
  heating: { source: 'hp-ates', emission: 'ceiling-panels' },
  cooling: { source: 'ates', emission: 'ceiling-panels' },
  electrical: { gridConnection: 'mv-transformer', topology: 'per-floor' },
};

export function createDefaultProject(): Project {
  return {
    id: 'project-1',
    name: 'Office',
    buildingType: 'office',
    standardId: 'nl',
    building: structuredClone(DEFAULT_BUILDING),
    inputs: { ...DEFAULT_INPUTS },
    variants: [{ id: 'v-a', name: 'A', choices: structuredClone(DEFAULT_CHOICES), overrides: {} }],
    activeVariantId: 'v-a',
  };
}
