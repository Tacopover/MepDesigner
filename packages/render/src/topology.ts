import type { TopoNode } from '@mcd/core';

export interface TopoBox {
  id: string;
  node: TopoNode;
  x: number;
  y: number;
  w: number;
  h: number;
  warn: boolean;
}

export interface TopoEdge {
  id: string;
  /** Polyline points. */
  points: [number, number][];
}

export interface TopoScene {
  width: number;
  height: number;
  boxes: TopoBox[];
  edges: TopoEdge[];
}

const HEAD_W = 132;
const HEAD_H = 44;
const LEAF_W = 84;
const leafW = (n: TopoNode) => (n.kind === 'mcc' ? 108 : LEAF_W);
const LEAF_H = 44;
const GAP = 8;
const GROUP_GAP = 18;
const ROW2_Y = 118;

/**
 * Electrical topology: supply chain (grid → transformer → MSB) as a row on top, sub-panels as a bus below.
 * Leaves are grouped (per level), so "per section" reads as pairs.
 */
export function layoutTopology(root: TopoNode, minWidth: number, warnTargets: Set<string>): TopoScene {
  // Walk the single-child chain from the root down to the distribution board.
  const chain: TopoNode[] = [root];
  let n = root;
  while (n.kind !== 'msb' && n.children.length === 1) {
    n = n.children[0]!;
    chain.push(n);
  }
  const board = chain[chain.length - 1]!;
  const leaves = board.children;

  // Leaves width with group gaps.
  let leavesW = 0;
  leaves.forEach((l, i) => {
    leavesW += leafW(l) + (i > 0 ? (l.group !== leaves[i - 1]!.group ? GROUP_GAP : GAP) : 0);
  });
  const width = Math.max(minWidth, leavesW + 40, chain.length * (HEAD_W + 48));
  const boxes: TopoBox[] = [];
  const edges: TopoEdge[] = [];

  const chainW = chain.length * HEAD_W + (chain.length - 1) * 48;
  let cx = (width - chainW) / 2;
  chain.forEach((c, i) => {
    boxes.push({ id: c.id, node: c, x: cx, y: 16, w: HEAD_W, h: HEAD_H, warn: warnTargets.has(c.id) });
    if (i > 0) edges.push({ id: `e-${chain[i - 1]!.id}-${c.id}`, points: [[cx - 48, 16 + HEAD_H / 2], [cx, 16 + HEAD_H / 2]] });
    cx += HEAD_W + 48;
  });
  const boardBox = boxes[boxes.length - 1]!;
  const busY = (16 + HEAD_H + ROW2_Y) / 2;
  const bx = boardBox.x + boardBox.w / 2;

  let lx = (width - leavesW) / 2;
  leaves.forEach((l, i) => {
    if (i > 0) lx += l.group !== leaves[i - 1]!.group ? GROUP_GAP : GAP;
    const w = leafW(l);
    boxes.push({ id: l.id, node: l, x: lx, y: ROW2_Y, w, h: LEAF_H, warn: warnTargets.has(l.id) });
    const mx = lx + w / 2;
    edges.push({ id: `e-${board.id}-${l.id}`, points: [[bx, 16 + HEAD_H], [bx, busY], [mx, busY], [mx, ROW2_Y]] });
    lx += w;
  });

  return { width, height: ROW2_Y + LEAF_H + 16, boxes, edges };
}
