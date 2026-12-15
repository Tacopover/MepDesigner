import type { Unit } from '@mcd/core';

/** 22 500 — thin-space thousands separator, as on Dutch drawings. */
export function fmtNumber(v: number, decimals = 0): string {
  const fixed = v.toFixed(decimals);
  const [int, dec] = fixed.split('.');
  const grouped = int!.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return dec ? `${grouped}.${dec}` : grouped;
}

export function decimalsFor(unit: Unit): number {
  return unit === 'm2/floor' ? 1 : 0;
}
