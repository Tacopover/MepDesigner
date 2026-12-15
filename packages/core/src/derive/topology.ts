import type { Building, ConceptChoices, Quantities } from '../model/types';
import { PLANT_NAMES } from '../content/nl-office/names';
import type { PlantItem, TopoNode } from './types';

/** Electrical distribution tree, generated from the topology choice and the derived plant. */
export function deriveTopology(building: Building, choices: ConceptChoices, q: Quantities, plant: PlantItem[]): TopoNode {
  const levelOrder = new Map(building.levels.map((l) => [l.id, l.index]));
  const sectionOrder = new Map(building.sections.map((s, i) => [s.id, i]));
  const panels = plant
    .filter((p) => p.kind === 'sub-panel')
    .sort((a, b) => (levelOrder.get(a.levelId)! - levelOrder.get(b.levelId)!) || (sectionOrder.get(a.sectionId)! - sectionOrder.get(b.sectionId)!));
  const children: TopoNode[] = panels.map((p) => ({
    id: p.id, kind: 'sub-panel', icon: 'sub-panel', label: PLANT_NAMES['sub-panel'], group: p.levelId,
    ...(p.tag !== undefined ? { tag: p.tag } : {}), ...(p.capacity ? { capacity: p.capacity } : {}), children: [],
  }));
  if (plant.some((p) => p.id === 'mcc-roof')) {
    children.push({ id: 'mcc-roof', kind: 'mcc', icon: 'mcc', label: PLANT_NAMES.mcc, group: 'roof', children: [] });
  }
  const msb: TopoNode = {
    id: 'msb', kind: 'msb', icon: 'msb', label: PLANT_NAMES.msb,
    capacity: { value: q['elec.demand'].value, unit: 'kVA' }, children,
  };
  const grid: TopoNode = {
    id: 'topo:grid', kind: 'grid', icon: 'grid',
    label: choices.electrical.gridConnection === 'mv-transformer' ? { en: 'MV grid', nl: 'MS-net' } : { en: 'LV grid', nl: 'LS-net' },
    children: [],
  };
  if (choices.electrical.gridConnection === 'mv-transformer') {
    grid.children.push({
      id: 'transformer', kind: 'transformer', icon: 'transformer', label: PLANT_NAMES.transformer,
      capacity: { value: q['elec.transformer'].value, unit: 'kVA' }, children: [msb],
    });
  } else {
    grid.children.push(msb);
  }
  return grid;
}
