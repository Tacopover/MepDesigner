/**
 * Stack layout: project + derived concept → positioned primitives of the schematic section.
 * Pure and renderer-agnostic: the UI draws these with SVG today; a PixiJS backend could draw the same scene.
 */
import type {
  Building, Capacity, DerivedConcept, DisciplineId, IconId, LevelKind, PlantKind, ShaftUse, TerminalKind,
} from '@mcd/core';

export interface Rect { x: number; y: number; w: number; h: number }

export interface LevelBand extends Rect { id: string; tag: string; kind: LevelKind }
export interface SectionBand { id: string; tag: string; x: number; w: number }
export interface ShaftRect extends Rect { id: string; use: ShaftUse; area: number }

export interface PlantTile extends Rect {
  id: string;
  discipline: DisciplineId;
  kind: PlantKind;
  icon: IconId;
  tag?: string;
  capacity?: Capacity;
  /** Where the tile comes from / goes to when it appears or disappears. */
  anchor?: { x: number; y: number };
  warn: boolean;
}

export interface RiserBar { id: string; discipline: DisciplineId; x: number; y1: number; y2: number; w: number; role: string }
export interface Connector { id: string; discipline: DisciplineId; x1: number; x2: number; y: number }
export interface TerminalRun {
  id: string;
  discipline: DisciplineId;
  kind: TerminalKind;
  levelId: string;
  sectionId: string;
  /** Run from the core edge (x1) to the facade edge (x2). */
  x1: number;
  x2: number;
  /** Facade side: -1 = left facade, +1 = right facade. */
  facade: -1 | 1;
  y: number;
  warn: boolean;
}

export interface WellsGlyph { present: boolean; x: number; yTop: number; yBottom: number }

export interface StackScene {
  width: number;
  height: number;
  groundY: number;
  /** The floor that shows emission in full detail when all disciplines are shown (others show a hint). */
  typicalLevelId: string;
  building: Rect;
  levels: LevelBand[];
  sections: SectionBand[];
  core: Rect;
  shafts: ShaftRect[];
  plant: PlantTile[];
  risers: RiserBar[];
  connectors: Connector[];
  terminals: TerminalRun[];
  wells: WellsGlyph;
  warnBadges: { id: string; x: number; y: number }[];
}

export const STACK_METRICS = {
  labelGutter: 64,
  sectionWidth: 400,
  coreWidth: 150,
  marginRight: 28,
  marginTop: 28,
  roofHeight: 66,
  floorHeight: 76,
  basementHeight: 76,
  wellsDepth: 58,
  tileW: 118,
  tileH: 40,
  slotPad: 12,
} as const;

const M = STACK_METRICS;

/** Lane offsets (from a level's top) per terminal kind. */
const LANE: Record<TerminalKind, (h: number) => number> = {
  diffusers: () => 9,
  'facade-grilles': () => 9,
  'air-cooling': () => 9,
  'ceiling-panels': () => 16,
  'fan-coils': () => 16,
  'floor-heating': (h) => h - 5,
  radiators: (h) => h - 14,
};
/** Cooling sits a few pixels below heating when both use the ceiling, so a climate ceiling reads as two bands. */
const laneOffset = (discipline: DisciplineId, kind: TerminalKind) =>
  discipline === 'cooling' && (kind === 'ceiling-panels' || kind === 'fan-coils') ? 6 : 0;

export function layoutStack(building: Building, d: DerivedConcept): StackScene {
  const levels = [...building.levels].sort((a, b) => b.index - a.index); // top first
  const warnTargets = new Set(d.warnings.flatMap((w) => w.targets));

  // ── Horizontal structure: sections with the core after `afterSection` ──
  const core0 = building.cores[0];
  const sections: SectionBand[] = [];
  let x = M.labelGutter;
  let coreRect: Rect = { x: 0, y: 0, w: 0, h: 0 };
  building.sections.forEach((s, i) => {
    const w = M.sectionWidth * (s.share * building.sections.length);
    sections.push({ id: s.id, tag: s.tag, x, w });
    x += w;
    if (core0 && core0.afterSection === i) {
      coreRect = { x, y: 0, w: M.coreWidth, h: 0 };
      x += M.coreWidth;
    }
  });
  const buildingRight = x;

  // ── Vertical structure ──
  const bands: LevelBand[] = [];
  let y = M.marginTop;
  for (const l of levels) {
    const h = l.kind === 'roof' ? M.roofHeight : l.kind === 'basement' ? M.basementHeight : M.floorHeight;
    bands.push({ id: l.id, tag: l.tag, kind: l.kind, x: M.labelGutter, y, w: buildingRight - M.labelGutter, h });
    y += h;
  }
  const byId = new Map(bands.map((b) => [b.id, b]));
  const basementTop = bands.find((b) => b.kind === 'basement')?.y ?? y;
  const bottom = y;
  const floorsTop = bands.find((b) => b.kind === 'floor')?.y ?? M.marginTop;
  coreRect = { ...coreRect, y: floorsTop, h: bottom - floorsTop };

  // ── Shafts inside the core, width follows the calculated area ──
  const shafts: ShaftRect[] = [];
  let sx = coreRect.x + 10;
  for (const s of core0?.shafts ?? []) {
    const claim = d.shafts.find((c) => c.shaftId === s.id);
    const area = claim?.area ?? 0;
    const w = area <= 0 ? 0 : Math.max(12, Math.min(64, 10 + area * 16));
    shafts.push({ id: s.id, use: s.use, area, x: sx, y: coreRect.y, w, h: coreRect.h });
    sx += w + (w > 0 ? 6 : 0);
  }
  const shaftById = new Map(shafts.map((s) => [s.id, s]));

  // ── Plant tiles ──
  const sectionById = new Map(sections.map((s) => [s.id, s]));
  const coreCenter = coreRect.x + coreRect.w / 2;
  const slotX = (sectionId: string, position: 'core' | 'middle' | 'facade'): number => {
    const s = sectionById.get(sectionId)!;
    const leftOfCore = s.x + s.w <= coreCenter;
    const near = leftOfCore ? s.x + s.w - M.slotPad - M.tileW : s.x + M.slotPad; // next to core
    const far = leftOfCore ? s.x + M.slotPad : s.x + s.w - M.slotPad - M.tileW; // next to facade
    const mid = s.x + (s.w - M.tileW) / 2;
    return position === 'core' ? near : position === 'facade' ? far : mid;
  };
  const tileY = (levelId: string) => {
    const b = byId.get(levelId)!;
    return b.y + (b.h - M.tileH) / 2 + (b.kind === 'floor' ? 6 : 0);
  };
  const posOf = new Map<string, { x: number; y: number }>();
  for (const p of d.plant) posOf.set(p.id, { x: slotX(p.sectionId, p.position), y: tileY(p.levelId) });
  // Anchors of items that do not exist (anymore) are computed from where they would be.
  const virtualAnchor: Record<string, { x: number; y: number }> = {
    'ahu-central': { x: slotX(building.sections[0]!.id, 'middle'), y: tileY(levels[0]!.id) },
  };
  const plant: PlantTile[] = d.plant.map((p) => {
    const pos = posOf.get(p.id)!;
    const anchor = p.anchorId ? (posOf.get(p.anchorId) ?? virtualAnchor[p.anchorId]) : undefined;
    return {
      id: p.id, discipline: p.discipline, kind: p.kind, icon: p.icon, x: pos.x, y: pos.y, w: M.tileW, h: M.tileH,
      ...(p.tag !== undefined ? { tag: p.tag } : {}),
      ...(p.capacity ? { capacity: p.capacity } : {}),
      ...(anchor ? { anchor } : {}),
      warn: warnTargets.has(p.id),
    };
  });

  // ── Risers inside shafts ──
  const midY = (levelId: string) => { const b = byId.get(levelId)!; return b.y + b.h / 2 + (b.kind === 'floor' ? 6 : 0); };
  const risers: RiserBar[] = [];
  const offsetInShaft = new Map<string, number>();
  for (const r of d.risers) {
    const s = shaftById.get(r.shaftId);
    if (!s || s.w === 0) continue;
    const w = r.discipline === 'ventilation' ? 3 + r.weight * 9 : r.discipline === 'electrical' ? 3 + r.weight * 3 : 4;
    const off = offsetInShaft.get(s.id) ?? 4;
    offsetInShaft.set(s.id, off + w + 3);
    const ya = midY(r.fromLevelId);
    const yb = midY(r.toLevelId);
    risers.push({ id: r.id, discipline: r.discipline, role: r.role, x: s.x + off, y1: Math.min(ya, yb), y2: Math.max(ya, yb), w });
  }

  // ── Connectors: plant tile ↔ its discipline's riser on the same level ──
  const preferredRiser: Record<DisciplineId, string[]> = {
    ventilation: ['vent-supply', 'vent-exhaust'],
    heating: ['heat-flow'],
    cooling: ['cool-flow'],
    electrical: ['elec-feeder'],
  };
  const connectors: Connector[] = [];
  for (const t of plant) {
    if (t.kind === 'ahu-floor' || t.kind === 'buffer') continue;
    const riser = preferredRiser[t.discipline].map((id) => risers.find((r) => r.id === id)).find(Boolean);
    if (!riser) continue;
    const cy = t.y + t.h / 2;
    if (cy < riser.y1 - 1 || cy > riser.y2 + 1) continue;
    const rx = riser.x + riser.w / 2;
    const fromX = t.x + t.w / 2 < rx ? t.x + t.w : t.x;
    connectors.push({ id: `conn-${t.id}`, discipline: t.discipline, x1: Math.min(fromX, rx), x2: Math.max(fromX, rx), y: cy });
  }
  const feedTarget = plant.find((p) => p.id === 'transformer') ?? plant.find((p) => p.id === 'msb');
  if (feedTarget) {
    connectors.push({ id: 'grid-feed', discipline: 'electrical', x1: M.labelGutter - 16, x2: feedTarget.x, y: feedTarget.y + feedTarget.h / 2 });
  }

  // ── Terminal runs per level and section ──
  const terminals: TerminalRun[] = [];
  for (const t of d.terminals) {
    const b = byId.get(t.levelId)!;
    for (const s of sections) {
      const leftOfCore = s.x + s.w <= coreCenter;
      terminals.push({
        id: `${t.id}-${s.id}`, discipline: t.discipline, kind: t.kind, levelId: t.levelId, sectionId: s.id,
        x1: leftOfCore ? s.x + s.w - 6 : s.x + 6, x2: leftOfCore ? s.x + 6 : s.x + s.w - 6, facade: leftOfCore ? -1 : 1,
        y: b.y + LANE[t.kind](b.h) + laneOffset(t.discipline, t.kind),
        warn: warnTargets.has(`emission:${t.discipline}`),
      });
    }
  }

  // ── Warning badges for warnings that do not sit on a tile ──
  const warnBadges: StackScene['warnBadges'] = [];
  for (const disc of ['heating', 'cooling', 'ventilation'] as DisciplineId[]) {
    if (!warnTargets.has(`emission:${disc}`)) continue;
    const topRun = terminals.filter((r) => r.discipline === disc).sort((a, b) => a.y - b.y || b.x2 - a.x2)[0];
    if (topRun) warnBadges.push({ id: `badge-emission-${disc}`, x: Math.max(topRun.x1, topRun.x2) - 14, y: topRun.y - 14 });
  }

  // ── Wells below the basement ──
  const bSection = sections[sections.length - 1]!;
  const wells: WellsGlyph = {
    present: d.wells.present,
    x: bSection.x + bSection.w - M.slotPad - M.tileW / 2,
    yTop: bottom,
    yBottom: bottom + M.wellsDepth - 10,
  };

  const floorsBottomUp = building.levels.filter((l) => l.kind === 'floor').sort((a, b) => a.index - b.index);
  const typical = floorsBottomUp[Math.floor(floorsBottomUp.length / 2)] ?? floorsBottomUp[0];

  return {
    typicalLevelId: typical?.id ?? '',
    width: buildingRight + M.marginRight,
    height: bottom + M.wellsDepth,
    groundY: basementTop,
    building: { x: M.labelGutter, y: M.marginTop, w: buildingRight - M.labelGutter, h: bottom - M.marginTop },
    levels: bands,
    sections,
    core: coreRect,
    shafts,
    plant,
    risers,
    connectors,
    terminals,
    wells,
    warnBadges,
  };
}
