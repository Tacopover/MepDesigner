import { describe, expect, it } from 'vitest';
import {
  DEFAULT_STYLE, colorClashes, contrast, cssVars, normalizeHex, parseStyle, readableOn, resolveTheme,
} from '../src/theme/style';

const stack = (id: string) => `'${id}', sans-serif`;
const isFont = (id: string) => ['plex', 'archivo'].includes(id);

describe('company style', () => {
  it('normalises hex colours and rejects junk', () => {
    expect(normalizeHex('#abc')).toBe('#AABBCC');
    expect(normalizeHex('0f2238')).toBe('#0F2238');
    expect(normalizeHex('red')).toBeNull();
    expect(normalizeHex('#12345')).toBeNull();
  });

  it('parses broken or foreign input into a valid style', () => {
    const s = parseStyle({ brandColor: 'nope', tone: 'purple', font: 'comic', corners: 'round', disciplineColors: { heating: '#f00' } }, isFont);
    expect(s.brandColor).toBe(DEFAULT_STYLE.brandColor);
    expect(s.tone).toBe('cool');
    expect(s.font).toBe('plex');
    expect(s.corners).toBe('round');
    expect(s.disciplineColors.heating).toBe('#FF0000');
    expect(s.disciplineColors.cooling).toBe(DEFAULT_STYLE.disciplineColors.cooling);
    expect(parseStyle(null, isFont)).toEqual(DEFAULT_STYLE);
  });

  it('only accepts image data URLs as logo', () => {
    expect(parseStyle({ logo: 'https://example.com/x.png' }, isFont).logo).toBeNull();
    expect(parseStyle({ logo: 'data:text/html;base64,AAAA' }, isFont).logo).toBeNull();
    expect(parseStyle({ logo: 'data:image/png;base64,AAAA' }, isFont).logo).toBe('data:image/png;base64,AAAA');
  });

  it('keeps top-bar text readable on any brand colour', () => {
    for (const brand of ['#0F2238', '#FFE600', '#7A1F2B', '#F2F2F2', '#2A9152']) {
      const th = resolveTheme({ ...DEFAULT_STYLE, brandColor: brand }, stack);
      expect(contrast(th.tokens.barInk, th.tokens.barBg)).toBeGreaterThanOrEqual(4.5);
    }
    expect(readableOn('#FFE600')).toBe('#111111');
  });

  it('flags discipline colours that are hard to tell apart, including the warning colour', () => {
    expect(colorClashes(DEFAULT_STYLE.disciplineColors)).toEqual({});
    const c = colorClashes({ ...DEFAULT_STYLE.disciplineColors, cooling: '#0F9AC0', electrical: '#EA8A10' });
    expect(c.cooling).toBe('ventilation');
    expect(c.ventilation).toBe('cooling');
    expect(c.electrical).toBe('warning');
  });

  it('exposes css variables for colours, fonts, radii and the drawing grid', () => {
    const v = cssVars(resolveTheme({ ...DEFAULT_STYLE, drawingGrid: false, corners: 'soft' }, stack));
    expect(v['--d-heating']).toBe(DEFAULT_STYLE.disciplineColors.heating);
    expect(v['--slab-edge']).toBeDefined();
    expect(v['--ink2']).toBeDefined();
    expect(v['--r']).toBe('6px');
    expect(v['--canvas-grid']).toBe('none');
  });
});
