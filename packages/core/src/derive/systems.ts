import type { Building, ConceptChoices, Quantities } from '../model/types';
import type { PlantItem, Riser, ShaftClaim, Terminal, TerminalKind, Wells } from './types';

interface SystemsInput {
  building: Building;
  choices: ConceptChoices;
  q: Quantities;
}

const floorsOf = (b: Building) => b.levels.filter((l) => l.kind === 'floor').sort((a, c) => a.index - c.index);
const levelOf = (b: Building, kind: 'roof' | 'basement') => b.levels.find((l) => l.kind === kind);

function shaftFor(b: Building, use: 'air' | 'hydronic' | 'electrical'): string {
  for (const c of b.cores) for (const s of c.shafts) if (s.use === use) return s.id;
  return 'none';
}

export function deriveSystems({ building: b, choices, q }: SystemsInput) {
  const plant: PlantItem[] = [];
  const risers: Riser[] = [];
  const terminals: Terminal[] = [];
  const floors = floorsOf(b);
  const roof = levelOf(b, 'roof');
  const basement = levelOf(b, 'basement');
  const top = floors[floors.length - 1]!;
  const ground = floors[0]!;
  const [secA, secB] = [b.sections[0]!, b.sections[b.sections.length - 1]!];
  const roofId = roof?.id ?? top.id;
  const plantLevelLow = basement?.id ?? ground.id;

  // ── Ventilation ──
  const vent = choices.ventilation;
  const airShaft = shaftFor(b, 'air');
  if (vent.system === 'balanced-hr') {
    if (vent.ahuPlacement === 'central-roof') {
      plant.push({ id: 'ahu-central', discipline: 'ventilation', kind: 'ahu', icon: 'ahu', levelId: roofId, sectionId: secA.id,
        position: 'middle', capacity: { value: q['vent.airflow'].value, unit: 'm3/h' } });
      risers.push(
        { id: 'vent-supply', discipline: 'ventilation', role: 'supply', shaftId: airShaft, fromLevelId: ground.id, toLevelId: roofId, weight: 1 },
        { id: 'vent-exhaust', discipline: 'ventilation', role: 'exhaust', shaftId: airShaft, fromLevelId: ground.id, toLevelId: roofId, weight: 1 },
      );
    } else {
      const per = q['vent.ahuCount'].value > 0 ? q['vent.airflow'].value / q['vent.ahuCount'].value : 0;
      for (const f of floors) {
        plant.push({ id: `ahu-${f.id}`, discipline: 'ventilation', kind: 'ahu-floor', icon: 'ahu-floor', levelId: f.id,
          sectionId: secA.id, position: 'facade', tag: f.tag, capacity: { value: Math.round(per / 100) * 100, unit: 'm3/h' },
          anchorId: 'ahu-central' });
      }
      risers.push({ id: 'vent-exhaust', discipline: 'ventilation', role: 'exhaust', shaftId: airShaft, fromLevelId: ground.id, toLevelId: roofId, weight: 0.25 });
    }
  } else if (vent.system === 'mech-exhaust') {
    plant.push({ id: 'exhaust-fan', discipline: 'ventilation', kind: 'exhaust-fan', icon: 'exhaust-fan', levelId: roofId,
      sectionId: secA.id, position: 'middle', capacity: { value: q['vent.airflow'].value, unit: 'm3/h' }, anchorId: 'ahu-central' });
    risers.push({ id: 'vent-exhaust', discipline: 'ventilation', role: 'exhaust', shaftId: airShaft, fromLevelId: ground.id, toLevelId: roofId, weight: 0.6 });
  }
  const ventTerminal: TerminalKind | null = vent.system === 'balanced-hr' ? 'diffusers' : 'facade-grilles';
  for (const f of floors) terminals.push({ id: `term-vent-${f.id}`, discipline: 'ventilation', kind: ventTerminal, levelId: f.id });

  // ── Heating ──
  const heat = choices.heating;
  const hydShaft = shaftFor(b, 'hydronic');
  const heatKw = { value: q['heat.capacity'].value, unit: 'kW' as const };
  switch (heat.source) {
    case 'hp-ates':
      plant.push({ id: 'heat-source', discipline: 'heating', kind: 'heat-pump', icon: 'heat-pump', levelId: plantLevelLow, sectionId: secB.id, position: 'core', capacity: heatKw });
      plant.push({ id: 'heat-buffer', discipline: 'heating', kind: 'buffer', icon: 'buffer', levelId: plantLevelLow, sectionId: secB.id, position: 'middle' });
      break;
    case 'hp-air':
      plant.push({ id: 'heat-source', discipline: 'heating', kind: 'heat-pump-air', icon: 'heat-pump', levelId: roofId, sectionId: secB.id, position: 'middle', capacity: heatKw });
      plant.push({ id: 'heat-buffer', discipline: 'heating', kind: 'buffer', icon: 'buffer', levelId: plantLevelLow, sectionId: secB.id, position: 'middle' });
      break;
    case 'district':
      plant.push({ id: 'heat-source', discipline: 'heating', kind: 'delivery-set', icon: 'delivery-set', levelId: plantLevelLow, sectionId: secB.id, position: 'core', capacity: heatKw });
      break;
    case 'gas-boiler':
      plant.push({ id: 'heat-source', discipline: 'heating', kind: 'gas-boiler', icon: 'gas-boiler', levelId: roofId, sectionId: secB.id, position: 'middle', capacity: heatKw });
      break;
  }
  // Riser runs from the lowest to the highest point it connects: plant level(s) and served floors.
  const heatRiser: Record<typeof heat.source, [string, string]> = {
    'hp-ates': [plantLevelLow, top.id], district: [plantLevelLow, top.id], 'hp-air': [plantLevelLow, roofId], 'gas-boiler': [ground.id, roofId],
  };
  risers.push({ id: 'heat-flow', discipline: 'heating', role: 'flow', shaftId: hydShaft,
    fromLevelId: heatRiser[heat.source][0], toLevelId: heatRiser[heat.source][1], weight: 0.5 });
  const heatTerminal: Record<typeof heat.emission, TerminalKind> = {
    'ceiling-panels': 'ceiling-panels', 'floor-heating': 'floor-heating', 'fan-coils': 'fan-coils', 'radiators-ht': 'radiators',
  };
  for (const f of floors) terminals.push({ id: `term-heat-${f.id}`, discipline: 'heating', kind: heatTerminal[heat.emission], levelId: f.id });

  // ── Cooling ──
  const cool = choices.cooling;
  const wells: Wells = { present: heat.source === 'hp-ates' || cool.source === 'ates' };
  if (cool.source !== 'none') {
    const coolKw = { value: q['cool.capacity'].value, unit: 'kW' as const };
    let coolLevel = plantLevelLow;
    if (cool.source === 'chiller') {
      coolLevel = roofId;
      plant.push({ id: 'chiller', discipline: 'cooling', kind: 'chiller', icon: 'chiller', levelId: roofId, sectionId: secB.id, position: 'facade', capacity: coolKw });
    } else {
      plant.push({ id: 'ates-hex', discipline: 'cooling', kind: 'ates-hex', icon: 'ates', levelId: plantLevelLow, sectionId: secB.id, position: 'facade', capacity: coolKw });
    }
    risers.push({ id: 'cool-flow', discipline: 'cooling', role: 'flow', shaftId: hydShaft,
      fromLevelId: coolLevel === roofId ? ground.id : coolLevel, toLevelId: coolLevel === roofId ? roofId : top.id, weight: 0.5 });
    const coolTerminal: Record<typeof cool.emission, TerminalKind> = { 'ceiling-panels': 'ceiling-panels', 'fan-coils': 'fan-coils', air: 'air-cooling' };
    for (const f of floors) terminals.push({ id: `term-cool-${f.id}`, discipline: 'cooling', kind: coolTerminal[cool.emission], levelId: f.id });
  }

  // ── Electrical ──
  const el = choices.electrical;
  const elShaft = shaftFor(b, 'electrical');
  const demand = q['elec.demand'].value;
  if (el.gridConnection === 'mv-transformer') {
    plant.push({ id: 'transformer', discipline: 'electrical', kind: 'transformer', icon: 'transformer', levelId: plantLevelLow, sectionId: secA.id,
      position: 'facade', capacity: { value: q['elec.transformer'].value, unit: 'kVA' } });
  }
  plant.push({ id: 'msb', discipline: 'electrical', kind: 'msb', icon: 'msb', levelId: plantLevelLow, sectionId: secA.id, position: 'middle',
    capacity: { value: demand, unit: 'kVA' } });
  const panelCount = el.topology === 'per-floor' ? floors.length : floors.length * b.sections.length;
  const perPanel = Math.round((demand * 0.6) / panelCount / 5) * 5; // PLACEHOLDER: share of demand on floor panels
  for (const f of floors) {
    if (el.topology === 'per-floor') {
      plant.push({ id: `sp-${f.id}-${secB.id}`, discipline: 'electrical', kind: 'sub-panel', icon: 'sub-panel', levelId: f.id,
        sectionId: secB.id, position: 'core', tag: f.tag, capacity: { value: perPanel, unit: 'kVA' } });
    } else {
      for (const s of b.sections) {
        plant.push({ id: `sp-${f.id}-${s.id}`, discipline: 'electrical', kind: 'sub-panel', icon: 'sub-panel', levelId: f.id,
          sectionId: s.id, position: 'core', tag: `${f.tag}${s.tag}`, capacity: { value: perPanel, unit: 'kVA' },
          anchorId: `sp-${f.id}-${secB.id}` });
      }
    }
  }
  const roofPlant = plant.some((p) => p.levelId === roofId && p.discipline !== 'electrical');
  if (roofPlant) {
    plant.push({ id: 'mcc-roof', discipline: 'electrical', kind: 'mcc', icon: 'mcc', levelId: roofId, sectionId: secB.id, position: 'core' });
  }
  risers.push({ id: 'elec-feeder', discipline: 'electrical', role: 'feeder', shaftId: elShaft, fromLevelId: plantLevelLow,
    toLevelId: roofPlant ? roofId : top.id, weight: el.topology === 'per-floor' ? 0.4 : 0.6 });

  const shafts: ShaftClaim[] = [
    { shaftId: airShaft, discipline: 'ventilation', area: q['vent.shaftArea'].value },
    { shaftId: hydShaft, discipline: 'heating', area: q['hydronic.shaftArea'].value },
    { shaftId: elShaft, discipline: 'electrical', area: q['elec.shaftArea'].value },
  ];
  // Ventilation riser thickness follows the calculated shaft area.
  const ventRisers = risers.filter((r) => r.discipline === 'ventilation');
  for (const r of ventRisers) r.weight = Math.min(1, Math.max(0.15, q['vent.shaftArea'].value / ventRisers.length / 1.3));

  return { plant, risers, terminals, shafts, wells };
}
