import type { DisciplineId } from '@mcd/core';

/**
 * Design tokens. Colour only ever means a discipline, or orange for a rule warning.
 * Discipline colours (user, 2026-12-15): ventilation cyan, heating red, cooling dark blue, electrical green.
 */
export const DISCIPLINE_COLOR: Record<DisciplineId, string> = {
  ventilation: '#16A3C7',
  heating: '#D8434B',
  cooling: '#2747A8',
  electrical: '#2E9B57',
};

export const TOKENS = {
  paper: '#F6F5F2',
  surface: '#FFFFFF',
  ink: '#1C2430',
  ink2: '#5B6573',
  ink3: '#8E97A3',
  line: '#E3E1DC',
  slab: '#ECEAE5',
  slabEdge: '#C9C5BD',
  core: '#DDD9D1',
  shaft: '#CFCAC0',
  tech: '#F1EFEA',
  earth: '#E2DED6',
  warn: '#F29A1A',
} as const;

/** Hex colour with alpha (0..1). */
export function alpha(hex: string, a: number): string {
  return hex + Math.round(a * 255).toString(16).padStart(2, '0');
}

export function cssVars(): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(TOKENS)) vars[`--${k}`] = v;
  for (const [k, v] of Object.entries(DISCIPLINE_COLOR)) vars[`--d-${k}`] = v;
  return vars;
}
