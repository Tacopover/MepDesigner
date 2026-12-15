import type { LocalizedText } from '../i18n';
import type { IconId } from '../model/icons';
import type { ConceptChoices, DisciplineId, Quantities } from '../model/types';
import { CHAIN_STAGES, type ChainStage, type ChainStep, type EnergyChain } from './types';

type StepSpec = [IconId, LocalizedText, string?] | null;

function chain(discipline: DisciplineId, specs: Record<ChainStage, StepSpec>): EnergyChain {
  return {
    discipline,
    steps: CHAIN_STAGES.map((stage): ChainStep => {
      const s = specs[stage];
      const id = `chain:${discipline}:${stage}`;
      if (!s) return { id, stage, icon: 'none', label: { en: '—' }, empty: true };
      return s[2] !== undefined ? { id, stage, icon: s[0], label: s[1], detail: s[2] } : { id, stage, icon: s[0], label: s[1] };
    }),
  };
}

const fmt = (v: number) => Math.round(v).toLocaleString('en-US').replace(/,/g, ' ');

/** Source → generation → storage → distribution → emission, per climate discipline. PLACEHOLDER wording/temperatures. */
export function deriveChains(choices: ConceptChoices, q: Quantities): EnergyChain[] {
  const v = choices.ventilation;
  const h = choices.heating;
  const c = choices.cooling;

  const ventilation = chain('ventilation', {
    source: v.system === 'balanced-hr' ? ['outdoor-air', { en: 'Outdoor air' }] : ['facade-grille', { en: 'Facade grilles' }],
    generation:
      v.system === 'balanced-hr'
        ? v.ahuPlacement === 'central-roof'
          ? ['ahu', { en: 'Central AHU + HR' }, `${fmt(q['vent.airflow'].value)} m³/h`]
          : ['ahu-floor', { en: `${q['vent.ahuCount'].value}× AHU + HR` }, `${fmt(q['vent.airflow'].value)} m³/h`]
        : v.system === 'mech-exhaust'
          ? ['exhaust-fan', { en: 'Exhaust fan' }, `${fmt(q['vent.airflow'].value)} m³/h`]
          : null,
    storage: null,
    distribution:
      v.system === 'natural' ? null
        : v.system === 'balanced-hr' && v.ahuPlacement === 'per-floor' ? ['riser', { en: 'Ducts per floor' }]
        : ['riser', { en: 'Duct risers' }, `${q['vent.shaftArea'].value.toFixed(1)} m²`],
    emission: v.system === 'natural' ? ['facade-grille', { en: 'Openable windows' }] : ['diffuser', { en: v.system === 'balanced-hr' ? 'Diffusers' : 'Exhaust valves' }],
  });

  const ht = h.emission === 'radiators-ht';
  const heatEmission: Record<typeof h.emission, StepSpec> = {
    'ceiling-panels': ['ceiling-panels', { en: 'Climate ceiling' }],
    'floor-heating': ['floor-heating', { en: 'Floor heating' }],
    'fan-coils': ['fan-coil', { en: 'Fan coil units' }],
    'radiators-ht': ['radiator', { en: 'Radiators' }],
  };
  const kw = `${fmt(q['heat.capacity'].value)} kW`;
  const heatSource: Record<typeof h.source, [StepSpec, StepSpec, StepSpec]> = {
    'hp-ates': [['ates', { en: 'ATES warm well' }], ['heat-pump', { en: 'Heat pump' }, kw], ['buffer', { en: 'Buffer tank' }]],
    'hp-air': [['outdoor-air', { en: 'Outdoor air' }], ['heat-pump', { en: 'Air heat pump' }, kw], ['buffer', { en: 'Buffer tank' }]],
    district: [['district-heat', { en: 'District heat' }], ['delivery-set', { en: 'Delivery set' }, kw], null],
    'gas-boiler': [['gas-grid', { en: 'Gas grid' }], ['gas-boiler', { en: 'Condensing boiler' }, kw], null],
  };
  const [hs, hg, hst] = heatSource[h.source];
  const heating = chain('heating', {
    source: hs, generation: hg, storage: hst,
    distribution: ['circuit', { en: ht ? 'HT circuit' : 'LT circuit' }, ht ? '70/50 °C' : '40/30 °C'],
    emission: heatEmission[h.emission],
  });

  const ckw = `${fmt(q['cool.capacity'].value)} kW`;
  const coolEmission: Record<typeof c.emission, StepSpec> = {
    'ceiling-panels': ['ceiling-panels', { en: 'Climate ceiling' }],
    'fan-coils': ['fan-coil', { en: 'Fan coil units' }],
    air: ['air-cooling', { en: 'Via supply air' }],
  };
  const cooling =
    c.source === 'none'
      ? chain('cooling', { source: null, generation: null, storage: null, distribution: null, emission: null })
      : chain('cooling', {
          source: c.source === 'ates' ? ['ates', { en: 'ATES cold well' }] : ['outdoor-air', { en: 'Outdoor air' }],
          generation: c.source === 'ates' ? ['ates', { en: 'Heat exchanger' }, ckw] : ['chiller', { en: 'Chiller' }, ckw],
          storage: c.source === 'chiller' ? ['buffer', { en: 'Buffer tank' }] : null,
          distribution: ['circuit', { en: 'Chilled water' }, c.source === 'ates' ? '16/19 °C' : '14/18 °C'],
          emission: coolEmission[c.emission],
        });

  return [ventilation, heating, cooling];
}
