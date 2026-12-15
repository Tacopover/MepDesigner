/**
 * Decision catalog for the office template (NL).
 *
 * ⚠ PLACEHOLDER CONTENT. Labels, pros and cons are a first draft by the developer, to be replaced
 * by the product owner's expert content. Every option carries `placeholder: true` until reviewed.
 */
import type { LocalizedText } from '../../i18n';
import type { IconId } from '../../model/icons';
import type { ConceptChoices, DisciplineId } from '../../model/types';

export interface OptionDef<V extends string = string> {
  id: V;
  icon: IconId;
  label: LocalizedText;
  pros: LocalizedText[];
  cons: LocalizedText[];
  placeholder: boolean;
}

export interface DecisionDef {
  discipline: DisciplineId;
  /** Key within `ConceptChoices[discipline]`. */
  key: string;
  label: LocalizedText;
  options: OptionDef[];
  /** When false, the decision is not relevant for the current concept (shown dimmed). */
  appliesWhen?: (choices: ConceptChoices) => boolean;
}

const P = true; // placeholder marker, kept short for readability below

export const DECISIONS: DecisionDef[] = [
  // ── Ventilation ──
  {
    discipline: 'ventilation',
    key: 'system',
    label: { en: 'Ventilation system' },
    options: [
      { id: 'balanced-hr', icon: 'ahu', placeholder: P, label: { en: 'Balanced with heat recovery' },
        pros: [{ en: 'High heat recovery' }, { en: 'Controlled comfort, filtered air' }],
        cons: [{ en: 'Needs AHU space and shafts' }] },
      { id: 'mech-exhaust', icon: 'exhaust-fan', placeholder: P, label: { en: 'Mechanical exhaust' },
        pros: [{ en: 'Simple, low investment' }, { en: 'Small exhaust shaft only' }],
        cons: [{ en: 'No heat recovery' }, { en: 'Draught risk at facade grilles' }] },
      { id: 'natural', icon: 'facade-grille', placeholder: P, label: { en: 'Natural ventilation' },
        pros: [{ en: 'No plant, no shafts' }],
        cons: [{ en: 'Comfort depends on weather' }, { en: 'Hard to meet office demand' }] },
    ],
  },
  {
    discipline: 'ventilation',
    key: 'ahuPlacement',
    label: { en: 'AHU placement' },
    appliesWhen: (c) => c.ventilation.system === 'balanced-hr',
    options: [
      { id: 'central-roof', icon: 'ahu', placeholder: P, label: { en: 'Central AHU on roof' },
        pros: [{ en: 'One plant room, easy maintenance' }, { en: 'No plant on office floors' }],
        cons: [{ en: 'Large shafts through the core' }] },
      { id: 'per-floor', icon: 'ahu-floor', placeholder: P, label: { en: 'One AHU per floor' },
        pros: [{ en: 'Small shafts' }, { en: 'Zoning per floor or tenant' }],
        cons: [{ en: 'Plant room on every floor' }, { en: 'Facade openings per floor' }] },
    ],
  },
  // ── Heating ──
  {
    discipline: 'heating',
    key: 'source',
    label: { en: 'Heat source' },
    options: [
      { id: 'hp-ates', icon: 'ates', placeholder: P, label: { en: 'Heat pump + ATES' },
        pros: [{ en: 'Very efficient, heating and cooling' }, { en: 'Common for Dutch offices' }],
        cons: [{ en: 'Permit and well investment' }] },
      { id: 'hp-air', icon: 'heat-pump', placeholder: P, label: { en: 'Air-source heat pump' },
        pros: [{ en: 'No wells, quick to realise' }, { en: 'Can also cool' }],
        cons: [{ en: 'Roof space and noise' }, { en: 'Lower efficiency in winter' }] },
      { id: 'district', icon: 'district-heat', placeholder: P, label: { en: 'District heating' },
        pros: [{ en: 'Minimal plant space' }, { en: 'No combustion on site' }],
        cons: [{ en: 'Only where a network exists' }, { en: 'Separate cooling needed' }] },
      { id: 'gas-boiler', icon: 'gas-boiler', placeholder: P, label: { en: 'Gas boiler' },
        pros: [{ en: 'Low investment' }],
        cons: [{ en: 'Not allowed for new builds (gas-free)' }, { en: 'High CO₂ emissions' }] },
    ],
  },
  {
    discipline: 'heating',
    key: 'emission',
    label: { en: 'Heat emission' },
    options: [
      { id: 'ceiling-panels', icon: 'ceiling-panels', placeholder: P, label: { en: 'Climate ceiling (LT)' },
        pros: [{ en: 'Low temperature, heats and cools' }, { en: 'Silent, no floor space' }],
        cons: [{ en: 'Fixed ceiling layout' }] },
      { id: 'floor-heating', icon: 'floor-heating', placeholder: P, label: { en: 'Floor heating (LT)' },
        pros: [{ en: 'Lowest supply temperature' }, { en: 'Invisible' }],
        cons: [{ en: 'Slow response' }, { en: 'Limits floor finishes' }] },
      { id: 'fan-coils', icon: 'fan-coil', placeholder: P, label: { en: 'Fan coil units (LT)' },
        pros: [{ en: 'Fast response, heats and cools' }, { en: 'Flexible for layout changes' }],
        cons: [{ en: 'Fan noise and maintenance' }] },
      { id: 'radiators-ht', icon: 'radiator', placeholder: P, label: { en: 'Radiators (HT)' },
        pros: [{ en: 'Simple and familiar' }],
        cons: [{ en: 'Needs 70 °C supply' }, { en: 'No cooling' }] },
    ],
  },
  // ── Cooling ──
  {
    discipline: 'cooling',
    key: 'source',
    label: { en: 'Cooling source' },
    options: [
      { id: 'ates', icon: 'ates', placeholder: P, label: { en: 'ATES (cold well)' },
        pros: [{ en: 'Very efficient, partly passive' }, { en: 'Balances the ATES wells' }],
        cons: [{ en: 'Requires ATES wells' }] },
      { id: 'chiller', icon: 'chiller', placeholder: P, label: { en: 'Chiller on roof' },
        pros: [{ en: 'Independent of heat source' }],
        cons: [{ en: 'Roof space and noise' }, { en: 'Higher energy use' }] },
      { id: 'none', icon: 'none', placeholder: P, label: { en: 'No active cooling' },
        pros: [{ en: 'No investment' }],
        cons: [{ en: 'Overheating risk in summer' }] },
    ],
  },
  {
    discipline: 'cooling',
    key: 'emission',
    label: { en: 'Cool emission' },
    appliesWhen: (c) => c.cooling.source !== 'none',
    options: [
      { id: 'ceiling-panels', icon: 'ceiling-panels', placeholder: P, label: { en: 'Climate ceiling' },
        pros: [{ en: 'Draught-free, silent' }, { en: 'Shared with heating' }],
        cons: [{ en: 'Limited peak capacity' }] },
      { id: 'fan-coils', icon: 'fan-coil', placeholder: P, label: { en: 'Fan coil units' },
        pros: [{ en: 'High capacity, fast' }],
        cons: [{ en: 'Fan noise and maintenance' }] },
      { id: 'air', icon: 'air-cooling', placeholder: P, label: { en: 'Via ventilation air' },
        pros: [{ en: 'No extra emitters' }],
        cons: [{ en: 'Larger airflows and ducts' }, { en: 'Needs mechanical supply' }] },
    ],
  },
  // ── Electrical ──
  {
    discipline: 'electrical',
    key: 'gridConnection',
    label: { en: 'Grid connection' },
    options: [
      { id: 'mv-transformer', icon: 'transformer', placeholder: P, label: { en: 'MV with own transformer' },
        pros: [{ en: 'Capacity for heat pumps and EV' }, { en: 'Lower energy tariff' }],
        cons: [{ en: 'Transformer room needed' }] },
      { id: 'lv', icon: 'grid', placeholder: P, label: { en: 'LV connection' },
        pros: [{ en: 'No transformer room' }],
        cons: [{ en: 'Limited capacity' }] },
    ],
  },
  {
    discipline: 'electrical',
    key: 'topology',
    label: { en: 'Distribution' },
    options: [
      { id: 'per-floor', icon: 'sub-panel', placeholder: P, label: { en: 'Sub-panel per floor' },
        pros: [{ en: 'Few panels, one riser' }, { en: 'Simple metering per floor' }],
        cons: [{ en: 'Long final circuits' }] },
      { id: 'per-section', icon: 'sub-panel', placeholder: P, label: { en: 'Sub-panel per section' },
        pros: [{ en: 'Short final circuits' }, { en: 'Metering per tenant section' }],
        cons: [{ en: 'More panels and cupboards' }] },
    ],
  },
];

export function decisionsFor(discipline: DisciplineId): DecisionDef[] {
  return DECISIONS.filter((d) => d.discipline === discipline);
}

export function findOption(discipline: DisciplineId, key: string, optionId: string): OptionDef | undefined {
  return DECISIONS.find((d) => d.discipline === discipline && d.key === key)?.options.find((o) => o.id === optionId);
}
