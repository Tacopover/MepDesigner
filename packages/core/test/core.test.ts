import { describe, expect, it } from 'vitest';
import { createDefaultProject, createProjectStore, deriveConcept, warningsIfChosen } from '../src';

describe('default concept', () => {
  it('derives a central AHU on the roof and one sub-panel per floor', () => {
    const d = deriveConcept(createDefaultProject());
    expect(d.plant.find((p) => p.id === 'ahu-central')?.levelId).toBe('RF');
    expect(d.plant.filter((p) => p.kind === 'sub-panel')).toHaveLength(5);
    expect(d.warnings).toHaveLength(0);
  });
});

describe('store', () => {
  it('switches AHU placement, shrinks the air shaft, and undoes', () => {
    const store = createProjectStore(createDefaultProject());
    const before = deriveConcept(store.getState().project).quantities['vent.shaftArea'].value;
    store.dispatch({ type: 'setChoice', discipline: 'ventilation', key: 'ahuPlacement', value: 'per-floor' });
    const d = deriveConcept(store.getState().project);
    expect(d.plant.filter((p) => p.kind === 'ahu-floor')).toHaveLength(5);
    expect(d.quantities['vent.shaftArea'].value).toBeLessThan(before);
    store.undo();
    expect(deriveConcept(store.getState().project).plant.some((p) => p.id === 'ahu-central')).toBe(true);
    store.redo();
    expect(store.getState().canRedo).toBe(false);
  });

  it('splits sub-panels per section', () => {
    const store = createProjectStore(createDefaultProject());
    store.dispatch({ type: 'setChoice', discipline: 'electrical', key: 'topology', value: 'per-section' });
    const d = deriveConcept(store.getState().project);
    expect(d.plant.filter((p) => p.kind === 'sub-panel')).toHaveLength(10);
    expect(d.topology.children[0]!.children[0]!.children).toHaveLength(11); // 10 panels + roof MCC
  });

  it('overrides propagate downstream', () => {
    const store = createProjectStore(createDefaultProject());
    store.dispatch({ type: 'setOverride', quantity: 'vent.airflow', value: 40000 });
    const q = deriveConcept(store.getState().project).quantities;
    expect(q['vent.airflow'].overridden).toBe(true);
    // shaft area is downstream of airflow: 40 000 m³/h gives a bigger shaft than the default 22 500
    expect(q['vent.shaftArea'].calculated).toBeGreaterThan(3);
  });
});

describe('rules', () => {
  it('warns about radiators with a heat pump before and after choosing', () => {
    const p = createDefaultProject();
    expect(warningsIfChosen(p, 'heating', 'emission', 'radiators-ht')).toHaveLength(1);
    expect(warningsIfChosen(p, 'heating', 'emission', 'floor-heating')).toHaveLength(0);
  });
});
