import { describe, expect, it } from 'vitest';
import { applyCommand, createDefaultProject, deriveConcept } from '@mcd/core';
import { layoutChains, layoutStack, layoutTopology } from '../src';

describe('stack layout', () => {
  const project = createDefaultProject();

  it('places the central AHU on the roof band', () => {
    const scene = layoutStack(project.building, deriveConcept(project));
    const roof = scene.levels.find((l) => l.kind === 'roof')!;
    const ahu = scene.plant.find((p) => p.id === 'ahu-central')!;
    expect(ahu.y).toBeGreaterThanOrEqual(roof.y);
    expect(ahu.y + ahu.h).toBeLessThanOrEqual(roof.y + roof.h);
  });

  it('per-floor AHUs emerge from where the central AHU was, and the air shaft narrows', () => {
    const before = layoutStack(project.building, deriveConcept(project));
    const next = applyCommand(project, { type: 'setChoice', discipline: 'ventilation', key: 'ahuPlacement', value: 'per-floor' });
    const after = layoutStack(next.building, deriveConcept(next));
    const central = before.plant.find((p) => p.id === 'ahu-central')!;
    const floorAhus = after.plant.filter((p) => p.kind === 'ahu-floor');
    expect(floorAhus).toHaveLength(5);
    for (const t of floorAhus) expect(t.anchor).toEqual({ x: central.x, y: central.y });
    const airW = (s: typeof before) => s.shafts.find((x) => x.use === 'air')!.w;
    expect(airW(after)).toBeLessThan(airW(before));
  });
});

describe('drawer layouts', () => {
  it('lays out three chains of five stages and a topology with all panels', () => {
    const d = deriveConcept(createDefaultProject());
    const chains = layoutChains(d.chains, new Set());
    expect(chains.blocks).toHaveLength(15);
    expect(layoutChains(d.chains.filter((c) => c.discipline === 'heating'), new Set()).rows).toHaveLength(1);
    const topo = layoutTopology(d.topology, 1000, new Set());
    expect(topo.boxes.filter((b) => b.node.kind === 'sub-panel')).toHaveLength(5);
  });
});
