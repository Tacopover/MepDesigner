import type { LocalizedText } from '../../i18n';
import type { DisciplineId, Quantities, Quantity, QuantityId, Unit } from '../../model/types';
import type { CalcInput, CountryStandard } from '../types';
import { NL_PLACEHOLDERS as K } from './placeholders';

const LABELS: Record<QuantityId, [DisciplineId, Unit, LocalizedText]> = {
  'vent.airflow': ['ventilation', 'm3/h', { en: 'Supply airflow' }],
  'vent.ahuCount': ['ventilation', 'pcs', { en: 'Number of AHUs' }],
  'vent.plantArea': ['ventilation', 'm2', { en: 'AHU plant rooms' }],
  'vent.shaftArea': ['ventilation', 'm2/floor', { en: 'Air shaft' }],
  'heat.capacity': ['heating', 'kW', { en: 'Heating capacity' }],
  'heat.flow': ['heating', 'm3/h-water', { en: 'Heating water flow' }],
  'heat.plantArea': ['heating', 'm2', { en: 'Heating plant room' }],
  'cool.capacity': ['cooling', 'kW', { en: 'Cooling capacity' }],
  'cool.plantArea': ['cooling', 'm2', { en: 'Cooling plant room' }],
  'hydronic.shaftArea': ['heating', 'm2/floor', { en: 'Pipe shaft' }],
  'elec.demand': ['electrical', 'kVA', { en: 'Electrical demand' }],
  'elec.transformer': ['electrical', 'kVA', { en: 'Transformer' }],
  'elec.plantArea': ['electrical', 'm2', { en: 'Electrical rooms' }],
  'elec.shaftArea': ['electrical', 'm2/floor', { en: 'Electrical shaft' }],
};

function round(v: number, step: number): number {
  return Math.round(v / step) * step;
}

/** Placeholder calculation chain: inputs → loads/airflows → central capacities → space claims. */
function calculate(input: CalcInput): Quantities {
  const { inputs, choices, overrides, floorCount } = input;
  const out = {} as Quantities;
  // Each step reads upstream values through `use`, so an override propagates downstream.
  const use = (id: QuantityId, calculated: number): number => {
    const [discipline, unit, label] = LABELS[id];
    const o = overrides[id];
    const q: Quantity = {
      id, discipline, unit, label, calculated,
      value: o ?? calculated,
      overridden: o !== undefined,
      placeholder: true,
    };
    out[id] = q;
    return q.value;
  };

  // ── Ventilation ──
  const v = K.ventilation;
  const sys = choices.ventilation.system;
  const perFloor = sys === 'balanced-hr' && choices.ventilation.ahuPlacement === 'per-floor';
  const airflow = use('vent.airflow', sys === 'natural' ? 0 : round(inputs.occupants * v.airflowPerPerson, 500));
  const ahuCount = use('vent.ahuCount', sys !== 'balanced-hr' ? 0 : perFloor ? floorCount : 1);
  const perAhu = ahuCount > 0 ? airflow / ahuCount : 0;
  use('vent.plantArea',
    sys === 'balanced-hr' ? round(ahuCount * ((perAhu / 1000) * v.plantAreaPer1000 + v.plantAreaFixedPerRoom), 5)
      : sys === 'mech-exhaust' ? v.exhaustFanRoomArea : 0);
  const ductArea = airflow / (3600 * v.ductVelocity);
  use('vent.shaftArea', round(
    sys === 'balanced-hr' ? (perFloor ? v.perFloorResidualShaft : 2 * ductArea * v.shaftFactor)
      : sys === 'mech-exhaust' ? ductArea * v.shaftFactor : 0, 0.1));

  // ── Heating ──
  const h = K.heating;
  const heatKw = use('heat.capacity', round((inputs.grossFloorArea * h.loadPerM2) / 1000, 10));
  const dT = choices.heating.emission === 'radiators-ht' ? h.deltaT_HT : h.deltaT_LT;
  use('heat.flow', round(heatKw / (1.16 * dT), 1));
  const heatPlant = heatKw * h.plantAreaPerKw[choices.heating.source]
    + (choices.heating.source === 'hp-air' ? heatKw * h.roofAreaPerKwAirHp : 0);
  use('heat.plantArea', round(heatPlant, 5));

  // ── Cooling ──
  const c = K.cooling;
  const coolKw = use('cool.capacity', choices.cooling.source === 'none' ? 0 : round((inputs.grossFloorArea * c.loadPerM2) / 1000, 10));
  use('cool.plantArea', round(coolKw * c.plantAreaPerKw[choices.cooling.source], 5));
  use('hydronic.shaftArea', round(K.hydronic.shaftBase + ((heatKw + coolKw) / 1000) * K.hydronic.shaftPerMw, 0.1));

  // ── Electrical ──
  const e = K.electrical;
  const hpElec = choices.heating.source.startsWith('hp-') ? heatKw / e.heatPumpCop : 0;
  const chillerElec = choices.cooling.source === 'chiller' ? coolKw / e.chillerEer : 0;
  const demand = use('elec.demand', round(inputs.grossFloorArea * e.basePerM2 + hpElec + chillerElec + (airflow / 1000) * e.ahuKvaPer1000, 10));
  const mv = choices.electrical.gridConnection === 'mv-transformer';
  const trafo = use('elec.transformer', mv ? (e.transformerSizes.find((s) => s >= demand) ?? e.transformerSizes[e.transformerSizes.length - 1]!) : 0);
  use('elec.plantArea', e.msbRoomArea + (trafo > 0 ? e.transformerRoomArea : 0));
  use('elec.shaftArea', choices.electrical.topology === 'per-floor' ? e.shaftPerFloorPanel : e.shaftPerSectionPanel);

  return out;
}

export const NL_STANDARD: CountryStandard = {
  id: 'nl',
  name: { en: 'Netherlands', nl: 'Nederland' },
  calculate,
};
