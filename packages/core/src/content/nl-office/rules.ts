/**
 * Compatibility rules for the office template. Rules warn, they never block.
 * ⚠ PLACEHOLDER: rule set and wording to be supplied by the product owner.
 */
import type { LocalizedText } from '../../i18n';
import type { ConceptChoices, DisciplineId, Quantities } from '../../model/types';
import { NL_PLACEHOLDERS } from '../../standards/nl/placeholders';

export interface RuleWarning {
  ruleId: string;
  /** The decision the warning is attached to (its card gets the orange marker). */
  discipline: DisciplineId;
  decisionKey: string;
  message: LocalizedText;
  /** Ids of derived elements to mark on the views (plant ids, `emission:<discipline>`, chain step ids). */
  targets: string[];
}

export interface RuleContext {
  choices: ConceptChoices;
  quantities: Quantities;
}

export interface Rule {
  id: string;
  check(ctx: RuleContext): RuleWarning | null;
}

export const RULES: Rule[] = [
  {
    id: 'hp-needs-lt-emission',
    check: ({ choices }) =>
      choices.heating.source.startsWith('hp-') && choices.heating.emission === 'radiators-ht'
        ? {
            ruleId: 'hp-needs-lt-emission', discipline: 'heating', decisionKey: 'emission',
            message: { en: 'Radiators need ~70 °C; a heat pump is only efficient up to ~45 °C.' },
            targets: ['emission:heating', 'heat-source', 'chain:heating:distribution', 'chain:heating:emission'],
          }
        : null,
  },
  {
    id: 'gas-free-new-build',
    check: ({ choices }) =>
      choices.heating.source === 'gas-boiler'
        ? {
            ruleId: 'gas-free-new-build', discipline: 'heating', decisionKey: 'source',
            message: { en: 'New buildings in the Netherlands must be gas-free.' },
            targets: ['heat-source', 'chain:heating:generation'],
          }
        : null,
  },
  {
    id: 'ates-cooling-needs-wells',
    check: ({ choices }) =>
      choices.cooling.source === 'ates' && choices.heating.source !== 'hp-ates'
        ? {
            ruleId: 'ates-cooling-needs-wells', discipline: 'cooling', decisionKey: 'source',
            message: { en: 'ATES cooling without an ATES heat pump unbalances the wells.' },
            targets: ['ates-hex', 'chain:cooling:source'],
          }
        : null,
  },
  {
    id: 'air-cooling-needs-mech-supply',
    check: ({ choices }) =>
      choices.cooling.source !== 'none' && choices.cooling.emission === 'air' && choices.ventilation.system !== 'balanced-hr'
        ? {
            ruleId: 'air-cooling-needs-mech-supply', discipline: 'cooling', decisionKey: 'emission',
            message: { en: 'Cooling via air needs balanced mechanical ventilation.' },
            targets: ['chain:cooling:emission'],
          }
        : null,
  },
  {
    id: 'lv-capacity',
    check: ({ choices, quantities }) =>
      choices.electrical.gridConnection === 'lv' && quantities['elec.demand'].value > NL_PLACEHOLDERS.electrical.lvMaxKva
        ? {
            ruleId: 'lv-capacity', discipline: 'electrical', decisionKey: 'gridConnection',
            message: { en: `Demand exceeds an LV connection (> ${NL_PLACEHOLDERS.electrical.lvMaxKva} kVA).` },
            targets: ['msb', 'topo:grid'],
          }
        : null,
  },
];

export function evaluateRules(ctx: RuleContext): RuleWarning[] {
  return RULES.map((r) => r.check(ctx)).filter((w): w is RuleWarning => w !== null);
}
