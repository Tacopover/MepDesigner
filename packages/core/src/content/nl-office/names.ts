/** Display names for disciplines, levels and plant kinds. PLACEHOLDER wording. */
import type { LocalizedText } from '../../i18n';
import type { DisciplineId, LevelKind } from '../../model/types';

export const DISCIPLINE_NAMES: Record<DisciplineId, LocalizedText> = {
  ventilation: { en: 'Ventilation', nl: 'Ventilatie' },
  heating: { en: 'Heating', nl: 'Verwarming' },
  cooling: { en: 'Cooling', nl: 'Koeling' },
  electrical: { en: 'Electrical', nl: 'Elektra' },
};

export const LEVEL_KIND_NAMES: Record<LevelKind, LocalizedText> = {
  basement: { en: 'Basement', nl: 'Kelder' },
  floor: { en: 'Floor', nl: 'Verdieping' },
  roof: { en: 'Roof', nl: 'Dak' },
};

export type PlantKind =
  | 'ahu' | 'ahu-floor' | 'exhaust-fan' | 'heat-pump' | 'heat-pump-air' | 'buffer' | 'delivery-set'
  | 'gas-boiler' | 'chiller' | 'ates-hex' | 'msb' | 'transformer' | 'sub-panel' | 'mcc';

/** Short names used on stack tiles and in the topology tree. PLACEHOLDER wording. */
export const PLANT_NAMES: Record<PlantKind, LocalizedText> = {
  ahu: { en: 'AHU', nl: 'LBK' },
  'ahu-floor': { en: 'AHU', nl: 'LBK' },
  'exhaust-fan': { en: 'Exhaust fan', nl: 'Afzuigventilator' },
  'heat-pump': { en: 'Heat pump', nl: 'Warmtepomp' },
  'heat-pump-air': { en: 'Air HP', nl: 'Lucht-WP' },
  buffer: { en: 'Buffer', nl: 'Buffervat' },
  'delivery-set': { en: 'Delivery set', nl: 'Afleverset' },
  'gas-boiler': { en: 'Gas boiler', nl: 'Gasketel' },
  chiller: { en: 'Chiller', nl: 'Koelmachine' },
  'ates-hex': { en: 'ATES HEX', nl: 'WKO-WW' },
  msb: { en: 'MSB', nl: 'HSB' },
  transformer: { en: 'Transformer', nl: 'Trafo' },
  'sub-panel': { en: 'SP', nl: 'OV' },
  mcc: { en: 'MCC roof', nl: 'IBK dak' },
};
