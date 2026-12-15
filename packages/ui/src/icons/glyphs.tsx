import type { IconId } from '@mcd/core';

/**
 * The MEP glyph set: 24×24 grid, 1.75 stroke, round caps and joins (same grammar as Lucide,
 * which supplies the generic UI icons). One glyph per concept, reused on cards, stack and chains.
 */
const PATHS: Record<IconId, string> = {
  ahu: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="8" cy="12" r="3"/><path d="M8 9v6M5 12h6M14 9l3 3-3 3M17.5 9l3 3-3 3"/>',
  'ahu-floor': '<rect x="2.5" y="4" width="19" height="11" rx="2"/><circle cx="8" cy="9.5" r="2.6"/><path d="M14 7l2.5 2.5L14 12M17.5 7L20 9.5 17.5 12M2 20h20"/>',
  'exhaust-fan': '<circle cx="12" cy="12" r="8.5"/><path d="M12 12c0-3 1.5-5 4-5M12 12c2.6 1.5 3.4 3.9 2 6.2M12 12c-2.6 1.5-5 1-6.2-1.3"/>',
  'facade-grille': '<rect x="7" y="3" width="10" height="18" rx="1.5"/><path d="M9.5 7.5h5M9.5 10.5h5M9.5 13.5h5M9.5 16.5h5"/>',
  'heat-pump': '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="4.5"/><path d="M12 7.5v9M7.5 12h9"/>',
  ates: '<path d="M3 6h18"/><path d="M8 6v12M16 6v12"/><circle cx="8" cy="19.5" r="1.6"/><circle cx="16" cy="19.5" r="1.6"/><path d="M5 3l1.5 1.5L8 3M16 3l1.5 1.5L19 3"/>',
  'outdoor-air': '<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
  'district-heat': '<path d="M3 13h18M7 13V8M12 13v5M17 13V8"/><circle cx="7" cy="6.5" r="1.6"/><circle cx="12" cy="19.5" r="1.6"/><circle cx="17" cy="6.5" r="1.6"/>',
  'delivery-set': '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M7.5 8.5l2 7 2.5-7 2.5 7 2-7"/>',
  'gas-boiler': '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 16.5c-2 0-3-1.4-3-3 0-2 3-4 3-6 0 2 3 4 3 6 0 1.6-1 3-3 3z"/>',
  'gas-grid': '<circle cx="12" cy="12" r="8.5"/><path d="M12 16c-1.7 0-2.6-1.2-2.6-2.6 0-1.8 2.6-3.4 2.6-5.2 0 1.8 2.6 3.4 2.6 5.2 0 1.4-.9 2.6-2.6 2.6z"/>',
  chiller: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 7v10M7.8 9.5l8.4 5M16.2 9.5l-8.4 5"/>',
  buffer: '<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M7 9.5h10M7 14.5h10"/>',
  circuit: '<path d="M3 9h15M15 6l3 3-3 3M21 15H6M9 12l-3 3 3 3"/>',
  'ceiling-panels': '<path d="M3 4.5h18"/><path d="M4 8.5h4.5M10 8.5h4M15.5 8.5H20" stroke-width="2.6"/><path d="M6 13v6M12 13v6M18 13v6" stroke-dasharray="1.5 2.5"/>',
  'floor-heating': '<path d="M3 19h18"/><path d="M5 14.5c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0"/><path d="M5 9c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0"/>',
  'fan-coil': '<rect x="3" y="5" width="18" height="9" rx="2"/><circle cx="8" cy="9.5" r="2.2"/><path d="M13 8h5M13 11h5M8 17v3M12 17v3M16 17v3"/>',
  radiator: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M7.5 5v12M12 5v12M16.5 5v12M5.5 17v2.5M18.5 17v2.5"/>',
  'air-cooling': '<path d="M3 7h9a2.5 2.5 0 1 0-2.5-2.5M3 11h11"/><path d="M17.5 12.5v9M13.6 14.7l7.8 4.6M21.4 14.7l-7.8 4.6"/>',
  diffuser: '<path d="M4 5h16M7 5l-2 5h14l-2-5"/><path d="M9 13.5v6M15 13.5v6M7 17.5l2 2 2-2M13 17.5l2 2 2-2"/>',
  grid: '<path d="M12 3L7 21M12 3l5 18M8.6 15h6.8M9.9 10h4.2M5 6.5h14"/>',
  transformer: '<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/>',
  msb: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M16 4v16"/><path d="M12.6 7.5l-2 4h3l-2 4"/>',
  'sub-panel': '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M13 6.5l-3 5.5h4l-3 5.5"/>',
  mcc: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.5 9v6M11 9v6M14.5 9v6"/><circle cx="18" cy="12" r="1"/>',
  riser: '<path d="M9 21V5M15 21V5M6 7.5l3-3 3 3M12 7.5l3-3 3 3"/>',
  none: '<circle cx="12" cy="12" r="8.5"/><path d="M6 18L18 6"/>',
};

export function Glyph({ id, size = 24, color = 'currentColor', strokeWidth = 1.75 }: { id: IconId; size?: number; color?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: PATHS[id] }} aria-hidden />
  );
}

/** Same glyph as an SVG group, for use inside the stack/tree/chain SVGs. */
export function GlyphG({ id, x, y, size = 24, color }: { id: IconId; x: number; y: number; size?: number; color: string }) {
  const s = size / 24;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={1.75}
      strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: PATHS[id] }} />
  );
}
