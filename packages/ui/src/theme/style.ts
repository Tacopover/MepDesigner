import { DISCIPLINES, type DisciplineId } from '@mcd/core';

/**
 * Company style ("huisstijl"): what a consultancy may customise so the app presents in its own style.
 * Pure data, no React: it can later move to org settings / a report exporter unchanged.
 *
 * What is deliberately NOT customisable: the layout, and the orange warning colour (a safety signal).
 * Brand colour is used for chrome only (top bar, primary buttons), never in the drawing, so colour
 * on the drawing keeps meaning "discipline".
 */
export type Tone = 'cool' | 'neutral' | 'warm';
export type Corners = 'square' | 'soft' | 'round';
export type TopBarStyle = 'solid' | 'light';
export type NumberFont = 'mono' | 'text';

export interface CompanyStyle {
  version: 1;
  /** Shown in the top bar instead of the product name when set. */
  companyName: string;
  /** Data URL (svg/png/jpg/webp) or null for a monogram. */
  logo: string | null;
  brandColor: string;
  topBar: TopBarStyle;
  tone: Tone;
  drawingGrid: boolean;
  /** Id from FONT_OPTIONS, or 'custom' for an uploaded font file. */
  font: string;
  customFont: { name: string; data: string } | null;
  numbers: NumberFont;
  corners: Corners;
  disciplineColors: Record<DisciplineId, string>;
}

/** Default: direction A "Drafting table" (user, 2026-12-15). */
export const DEFAULT_DISCIPLINE_COLORS: Record<DisciplineId, string> = {
  ventilation: '#0E9DBF',
  heating: '#CF3A40',
  cooling: '#25419B',
  electrical: '#2A9152',
};

export const DEFAULT_STYLE: CompanyStyle = {
  version: 1,
  companyName: '',
  logo: null,
  brandColor: '#0F2238',
  topBar: 'solid',
  tone: 'cool',
  drawingGrid: true,
  font: 'plex',
  customFont: null,
  numbers: 'mono',
  corners: 'square',
  disciplineColors: { ...DEFAULT_DISCIPLINE_COLORS },
};

export const WARN = '#E8890C';

/** Neutral ramps for the sheet, drawing and chrome. Hand-tuned per tone. */
const NEUTRALS: Record<Tone, Neutrals> = {
  cool: {
    canvas: '#EEF1F4', grid: '#DFE5EB', surface: '#FBFCFD', subtle: '#EAEEF3',
    ink: '#0F2238', ink2: '#4B5D74', ink3: '#7F8FA3', line: '#CDD5DF', lineStrong: '#B3BFCD',
    slab: '#DCE3EA', slabEdge: '#9FAEBF', core: '#C8D2DD', shaftLine: '#A3B1C1', tech: '#E5EAF0', earth: '#CFD6DE',
    roof: '#8696AA', ground: '#7A889A',
  },
  neutral: {
    canvas: '#F1F1F0', grid: '#E3E3E1', surface: '#FCFCFB', subtle: '#EDEDEB',
    ink: '#1A1A1A', ink2: '#575757', ink3: '#8C8C8C', line: '#D9D9D6', lineStrong: '#C2C2BE',
    slab: '#E4E4E1', slabEdge: '#A8A8A3', core: '#D3D3CF', shaftLine: '#B0B0AA', tech: '#EBEBE8', earth: '#D9D9D5',
    roof: '#93938D', ground: '#858580',
  },
  warm: {
    canvas: '#F3F0EA', grid: '#E6E0D6', surface: '#FDFCF9', subtle: '#EFEBE3',
    ink: '#2A2118', ink2: '#62574A', ink3: '#958A7C', line: '#DED6C9', lineStrong: '#CBC1B1',
    slab: '#E8E2D7', slabEdge: '#B0A592', core: '#D8D0C2', shaftLine: '#B9AE9B', tech: '#EEE9E0', earth: '#DDD5C7',
    roof: '#9E917D', ground: '#8F836F',
  },
};

interface Neutrals {
  canvas: string; grid: string; surface: string; subtle: string;
  ink: string; ink2: string; ink3: string; line: string; lineStrong: string;
  slab: string; slabEdge: string; core: string; shaftLine: string; tech: string; earth: string; roof: string; ground: string;
}

export interface Theme {
  tokens: Neutrals & {
    warn: string; warnBg: string; warnInk: string;
    brand: string; onBrand: string;
    barBg: string; barInk: string; barInk2: string; barLine: string; barOnBg: string; barOnInk: string; barRule: string;
  };
  disc: Record<DisciplineId, string>;
  radius: { r: number; sm: number; pill: number; tile: number };
  fonts: { ui: string; num: string; label: string };
  /** Small labels in caps with tracking (title-block look) when the number font is mono. */
  labelCaps: boolean;
  drawingGrid: boolean;
}

const RADII: Record<Corners, Theme['radius']> = {
  square: { r: 2, sm: 1, pill: 2, tile: 1.5 },
  soft: { r: 6, sm: 4, pill: 6, tile: 5 },
  round: { r: 11, sm: 7, pill: 999, tile: 9 },
};

/** Resolve a style into concrete values. `fontStack` maps a font id to a CSS family list. */
export function resolveTheme(style: CompanyStyle, fontStack: (id: string) => string): Theme {
  const n = NEUTRALS[style.tone];
  const brand = normalizeHex(style.brandColor) ?? DEFAULT_STYLE.brandColor;
  const onBrand = readableOn(brand);
  const darkBrand = onBrand === '#FFFFFF';
  const solid = style.topBar === 'solid';
  const ui = style.font === 'custom' && style.customFont ? `'${cssFamily(style.customFont.name)}', ${fontStack('plex')}` : fontStack(style.font);
  const mono = fontStack('plex-mono');
  return {
    tokens: {
      ...n,
      warn: WARN,
      warnBg: mix(WARN, n.surface, 0.12),
      warnInk: '#8F5200',
      brand,
      onBrand,
      barBg: solid ? brand : n.surface,
      barInk: solid ? onBrand : n.ink,
      barInk2: solid ? mix(onBrand, brand, darkBrand ? 0.62 : 0.7) : n.ink2,
      barLine: solid ? mix(onBrand, brand, darkBrand ? 0.18 : 0.22) : n.line,
      barOnBg: solid ? onBrand : brand,
      barOnInk: solid ? brand : onBrand,
      barRule: solid ? 'transparent' : brand,
    },
    disc: Object.fromEntries(
      DISCIPLINES.map((d) => [d, normalizeHex(style.disciplineColors[d]) ?? DEFAULT_DISCIPLINE_COLORS[d]]),
    ) as Record<DisciplineId, string>,
    radius: RADII[style.corners],
    fonts: { ui, num: style.numbers === 'mono' ? mono : ui, label: style.numbers === 'mono' ? mono : ui },
    labelCaps: true,
    drawingGrid: style.drawingGrid,
  };
}

/** CSS custom properties for the app root. Components use var(--…); SVG code reads the Theme directly. */
export function cssVars(theme: Theme): Record<string, string> {
  const v: Record<string, string> = {};
  for (const [k, val] of Object.entries(theme.tokens)) v[`--${kebab(k)}`] = val;
  for (const [k, val] of Object.entries(theme.disc)) v[`--d-${k}`] = val;
  v['--r'] = `${theme.radius.r}px`;
  v['--r-sm'] = `${theme.radius.sm}px`;
  v['--r-pill'] = `${theme.radius.pill}px`;
  v['--f-ui'] = theme.fonts.ui;
  v['--f-num'] = theme.fonts.num;
  v['--f-label'] = theme.fonts.label;
  v['--canvas-grid'] = theme.drawingGrid
    ? `linear-gradient(${theme.tokens.grid} 1px, transparent 1px), linear-gradient(90deg, ${theme.tokens.grid} 1px, transparent 1px)`
    : 'none';
  return v;
}

// ── Parsing (localStorage, imported style files) ──

/** Accept anything; return a valid style (unknown or broken fields fall back to defaults). */
export function parseStyle(raw: unknown, isFont: (id: string) => boolean): CompanyStyle {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const pick = <T extends string>(v: unknown, allowed: readonly T[], d: T): T => (allowed.includes(v as T) ? (v as T) : d);
  const dc = (o.disciplineColors && typeof o.disciplineColors === 'object' ? o.disciplineColors : {}) as Record<string, unknown>;
  const cf = o.customFont as { name?: unknown; data?: unknown } | null | undefined;
  const customFont = cf && typeof cf.name === 'string' && typeof cf.data === 'string' && cf.data.startsWith('data:')
    ? { name: cf.name.slice(0, 80), data: cf.data } : null;
  const font = typeof o.font === 'string' && (isFont(o.font) || (o.font === 'custom' && customFont)) ? o.font : DEFAULT_STYLE.font;
  return {
    version: 1,
    companyName: typeof o.companyName === 'string' ? o.companyName.slice(0, 60) : '',
    logo: typeof o.logo === 'string' && /^data:image\/(svg\+xml|png|jpeg|webp);/.test(o.logo) ? o.logo : null,
    brandColor: normalizeHex(o.brandColor) ?? DEFAULT_STYLE.brandColor,
    topBar: pick(o.topBar, ['solid', 'light'] as const, DEFAULT_STYLE.topBar),
    tone: pick(o.tone, ['cool', 'neutral', 'warm'] as const, DEFAULT_STYLE.tone),
    drawingGrid: typeof o.drawingGrid === 'boolean' ? o.drawingGrid : DEFAULT_STYLE.drawingGrid,
    font,
    customFont,
    numbers: pick(o.numbers, ['mono', 'text'] as const, DEFAULT_STYLE.numbers),
    corners: pick(o.corners, ['square', 'soft', 'round'] as const, DEFAULT_STYLE.corners),
    disciplineColors: Object.fromEntries(
      DISCIPLINES.map((d) => [d, normalizeHex(dc[d]) ?? DEFAULT_DISCIPLINE_COLORS[d]]),
    ) as Record<DisciplineId, string>,
  };
}

// ── Colour helpers ──

/** '#abc' / 'abc' / '#AABBCC' → '#AABBCC'; anything else → null. */
export function normalizeHex(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  let s = v.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.split('').map((c) => c + c).join('');
  return /^[0-9a-f]{6}$/i.test(s) ? `#${s.toUpperCase()}` : null;
}

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: [number, number, number]): string {
  return '#' + [r, g, b].map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** `a` mixed into `b` by `t` (0 → b, 1 → a). */
export function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = rgb(a);
  const [br, bg, bb] = rgb(b);
  return toHex([br + (ar - br) * t, bg + (ag - bg) * t, bb + (ab - bb) * t]);
}

/** Hex colour with alpha (0..1). */
export function alpha(hex: string, a: number): string {
  return hex + Math.round(a * 255).toString(16).padStart(2, '0');
}

function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** White or near-black text, whichever reads better on `bg`. */
export function readableOn(bg: string): string {
  return contrast('#FFFFFF', bg) >= contrast('#111111', bg) ? '#FFFFFF' : '#111111';
}

function oklab(hex: string): [number, number, number] {
  const [r, g, b] = rgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Perceptual distance (OKLab). Below ~0.1 two line colours are hard to tell apart on a drawing. */
export function colorDistance(a: string, b: string): number {
  const [l1, a1, b1] = oklab(a);
  const [l2, a2, b2] = oklab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}

export const TOO_CLOSE = 0.1;

/** For each discipline: the other discipline (or 'warning') its colour is too close to, if any. */
export function colorClashes(colors: Record<DisciplineId, string>): Partial<Record<DisciplineId, DisciplineId | 'warning'>> {
  const out: Partial<Record<DisciplineId, DisciplineId | 'warning'>> = {};
  for (const d of DISCIPLINES) {
    const c = colors[d];
    if (colorDistance(c, WARN) < TOO_CLOSE) { out[d] = 'warning'; continue; }
    for (const o of DISCIPLINES) if (o !== d && colorDistance(c, colors[o]) < TOO_CLOSE) { out[d] = o; break; }
  }
  return out;
}

function kebab(s: string): string {
  return s.replace(/[A-Z0-9]/g, (c) => `-${c.toLowerCase()}`).replace(/-(\d)/g, '$1');
}

/** A font name safe to put inside quotes in CSS. */
export function cssFamily(name: string): string {
  return name.replace(/['"\\;{}<>]/g, '').trim() || 'Company font';
}
