import { CHAIN_STAGES, type ChainStep, type DisciplineId, type EnergyChain } from '@mcd/core';

export interface ChainBlock extends ChainStep {
  discipline: DisciplineId;
  x: number;
  y: number;
  w: number;
  h: number;
  warn: boolean;
}

export interface ChainArrow { id: string; discipline: DisciplineId; x1: number; x2: number; y: number; dim: boolean }
export interface ChainRow { discipline: DisciplineId; y: number; h: number }

export interface ChainScene {
  width: number;
  height: number;
  labelWidth: number;
  columns: { stage: string; x: number; w: number }[];
  rows: ChainRow[];
  blocks: ChainBlock[];
  arrows: ChainArrow[];
}

const LABEL_W = 120;
const BLOCK_W = 156;
const BLOCK_H = 42;
const COL_GAP = 40;
const ROW_GAP = 10;
const TOP = 20;

/** Row labels are only drawn when several chains are shown; a single chain is named by its container. */
export function layoutChains(chains: EnergyChain[], warnTargets: Set<string>): ChainScene {
  const labelW = chains.length > 1 ? LABEL_W : 0;
  const columns = CHAIN_STAGES.map((stage, i) => ({ stage, x: labelW + i * (BLOCK_W + COL_GAP), w: BLOCK_W }));
  const rows: ChainRow[] = [];
  const blocks: ChainBlock[] = [];
  const arrows: ChainArrow[] = [];
  chains.forEach((c, r) => {
    const y = TOP + r * (BLOCK_H + ROW_GAP);
    rows.push({ discipline: c.discipline, y, h: BLOCK_H });
    c.steps.forEach((s, i) => {
      const col = columns[i]!;
      blocks.push({ ...s, discipline: c.discipline, x: col.x, y, w: BLOCK_W, h: BLOCK_H, warn: warnTargets.has(s.id) });
      if (i > 0) {
        const prev = c.steps[i - 1]!;
        arrows.push({ id: `${s.id}-arrow`, discipline: c.discipline, x1: col.x - COL_GAP + 6, x2: col.x - 6, y: y + BLOCK_H / 2, dim: !!(prev.empty || s.empty) });
      }
    });
  });
  const width = labelW + CHAIN_STAGES.length * BLOCK_W + (CHAIN_STAGES.length - 1) * COL_GAP + 8;
  return { width, height: TOP + chains.length * (BLOCK_H + ROW_GAP), labelWidth: labelW, columns, rows, blocks, arrows };
}
