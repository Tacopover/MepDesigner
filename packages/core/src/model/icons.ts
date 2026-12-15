/**
 * The one icon language of the product. Content and derived views refer to glyphs by id;
 * the UI owns the actual drawings, so the same glyph shows up on cards, the stack and the chains.
 */
export const ICON_IDS = [
  'ahu', 'ahu-floor', 'exhaust-fan', 'facade-grille',
  'heat-pump', 'ates', 'outdoor-air', 'district-heat', 'delivery-set', 'gas-boiler', 'gas-grid',
  'chiller', 'buffer', 'circuit',
  'ceiling-panels', 'floor-heating', 'fan-coil', 'radiator', 'air-cooling', 'diffuser',
  'grid', 'transformer', 'msb', 'sub-panel', 'mcc', 'riser', 'none',
] as const;
export type IconId = (typeof ICON_IDS)[number];
