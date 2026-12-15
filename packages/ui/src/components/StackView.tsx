import { useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PLANT_NAMES, type DisciplineId } from '@mcd/core';
import { layoutStack, type PlantTile, type StackScene, type TerminalRun } from '@mcd/render';
import { isVisible, useConcept, useView } from '../state/store';
import { useT } from '../i18n';
import { alpha, useTheme } from '../theme';
import { GlyphG } from '../icons/glyphs';
import { fmtNumber } from '../format';

const spring = { type: 'spring', stiffness: 240, damping: 30, mass: 0.9 } as const;
const fade = { duration: 0.25 } as const;

/** Main canvas: schematic section of the building, generated from the model. */
export function StackView() {
  const { disc, tokens: tok } = useTheme();
  const { project, derived, revision } = useConcept();
  const { view, setView } = useView();
  const t = useT();
  const scene = useMemo(() => layoutStack(project.building, derived), [project.building, derived]);

  // "What changed": tiles that are new or moved since the previous render get a pulse.
  const prev = useRef<{ rev: number; pos: Map<string, string>; changed: Set<string> }>({ rev: -1, pos: new Map(), changed: new Set() });
  if (prev.current.rev !== revision) {
    const pos = new Map(scene.plant.map((p) => [p.id, `${p.x},${p.y}`]));
    const changed = new Set<string>();
    if (prev.current.rev >= 0) for (const [id, xy] of pos) if (prev.current.pos.get(id) !== xy) changed.add(id);
    prev.current = { rev: revision, pos, changed };
  }
  const changed = prev.current.changed;

  const layerOpacity = (d: DisciplineId) => (!isVisible(view, d) ? 0 : view.hovered && view.hovered !== d ? 0.3 : 1);

  return (
    <svg className="stack-svg" viewBox={`0 0 ${scene.width} ${scene.height}`} preserveAspectRatio="xMidYMid meet" role="img"
      aria-label="Building stack">
      <defs>
        <pattern id="earth" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill={tok.canvas} />
          <line x1="0" y1="0" x2="0" y2="8" stroke={tok.earth} strokeWidth="2.2" />
        </pattern>
        <pattern id="shaft-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={tok.shaftLine} strokeWidth="1" />
        </pattern>
        <filter id="tile-shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.6" floodColor={tok.ink} floodOpacity="0.10" />
        </filter>
      </defs>

      <Structure scene={scene} roofLabel={t('stack.roof')} coreLabel={t('stack.core')} typicalLabel={view.focus ? null : t('stack.typical')} />

      {/* Terminals (emission) per level */}
      <g>
        <AnimatePresence>
          {scene.terminals.map((r) => {
            // Full emission detail on every floor in focus mode; otherwise only on the typical floor.
            const full = view.focus || r.levelId === scene.typicalLevelId;
            return (
              <motion.g key={`${r.id}-${r.kind}-${full}`} initial={{ opacity: 0 }} animate={{ opacity: layerOpacity(r.discipline) }}
                exit={{ opacity: 0 }} transition={fade}>
                {full ? <TerminalGlyph run={r} /> : <TerminalHint run={r} />}
              </motion.g>
            );
          })}
        </AnimatePresence>
      </g>

      {/* Connectors plant ↔ riser */}
      <AnimatePresence>
        {scene.connectors.map((c) => (
          <motion.line key={c.id} initial={{ opacity: 0, x1: c.x1, x2: c.x2, y1: c.y, y2: c.y }}
            animate={{ opacity: layerOpacity(c.discipline), x1: c.x1, x2: c.x2, y1: c.y, y2: c.y }} exit={{ opacity: 0 }}
            transition={spring} stroke={disc[c.discipline]} strokeWidth={2} strokeLinecap="round" />
        ))}
      </AnimatePresence>

      {/* Grid connection point */}
      {scene.connectors.filter((c) => c.id === 'grid-feed').map((c) => (
        <motion.circle key="grid-point" initial={false} animate={{ cx: c.x1, cy: c.y, opacity: layerOpacity('electrical') }} r={4.5}
          fill={tok.surface} stroke={disc.electrical} strokeWidth={2} transition={spring} />
      ))}

      {/* Risers in the shafts */}
      <AnimatePresence>
        {scene.risers.map((r) => (
          <motion.rect key={r.id} rx={r.w / 2}
            initial={{ opacity: 0, x: r.x, y: r.y1, width: r.w, height: r.y2 - r.y1 }}
            animate={{ opacity: layerOpacity(r.discipline) * (r.role === 'exhaust' ? 0.55 : 1), x: r.x, y: r.y1, width: r.w, height: r.y2 - r.y1 }}
            exit={{ opacity: 0 }} transition={spring} fill={disc[r.discipline]} />
        ))}
      </AnimatePresence>

      {/* Wells */}
      <AnimatePresence>
        {scene.wells.present && (
          <motion.g key="wells" initial={{ opacity: 0 }} animate={{ opacity: Math.max(layerOpacity('heating'), layerOpacity('cooling')) }}
            exit={{ opacity: 0 }} transition={fade}>
            <Wells scene={scene} warm={t('stack.warm')} cold={t('stack.cold')} />
          </motion.g>
        )}
      </AnimatePresence>

      {/* Plant tiles */}
      <AnimatePresence>
        {scene.plant.map((p) => (
          <Tile key={p.id} tile={p} opacity={layerOpacity(p.discipline)} pulse={changed.has(p.id)} pulseKey={revision}
            name={t.text(PLANT_NAMES[p.kind])} unit={p.capacity ? t(`unit.${p.capacity.unit}`) : ''}
            onSelect={() => setView({ selected: p.discipline })} />
        ))}
      </AnimatePresence>

      {/* Warning badges not attached to a tile */}
      <AnimatePresence>
        {scene.warnBadges.map((b) => (
          <motion.g key={b.id} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.4 }}
            transition={spring} style={{ originX: `${b.x + 9}px`, originY: `${b.y + 9}px` }}>
            <WarnBadge x={b.x} y={b.y} />
          </motion.g>
        ))}
      </AnimatePresence>
    </svg>
  );
}

function Structure({ scene, roofLabel, coreLabel, typicalLabel }: { scene: StackScene; roofLabel: string; coreLabel: string; typicalLabel: string | null }) {
  const { tokens: tok } = useTheme();
  const { building: b, core } = scene;
  const basement = scene.levels.find((l) => l.kind === 'basement');
  return (
    <g>
      {/* Earth around the basement */}
      <rect x={0} y={scene.groundY} width={scene.width} height={scene.height - scene.groundY} fill="url(#earth)" />
      {scene.levels.map((l) => {
        const tech = l.kind !== 'floor';
        return (
          <g key={l.id}>
            <rect x={l.x} y={l.y} width={l.w} height={l.h} fill={l.kind === 'roof' ? 'transparent' : tech ? tok.tech : tok.slab}
              stroke={tok.slabEdge} strokeWidth={1} strokeDasharray={tech ? '5 4' : undefined} />
            {/* Slab on top of each floor / under the roof plant */}
            {l.kind !== 'roof' && <rect x={l.x - 4} y={l.y - 2} width={l.w + 8} height={4} rx={1} fill={tok.slabEdge} />}
            <text x={l.x - 24} y={l.y + l.h / 2 + 4} textAnchor="end" className="stack-level-label">
              {l.kind === 'roof' ? roofLabel : l.tag}
            </text>
            {typicalLabel && l.id === scene.typicalLevelId && (
              <text x={l.x - 24} y={l.y + l.h / 2 + 17} textAnchor="end" className="stack-typical-label">{typicalLabel}</text>
            )}
          </g>
        );
      })}
      {/* Roof slab */}
      {(() => {
        const top = scene.levels.find((l) => l.kind === 'floor');
        return top ? <rect x={top.x - 6} y={top.y - 4} width={top.w + 12} height={6} rx={1.5} fill={tok.roof} /> : null;
      })()}
      {/* Section tags */}
      {scene.sections.map((s) => (
        <text key={s.id} x={s.x + s.w / 2} y={b.y - 10} textAnchor="middle" className="stack-section-label">{s.tag}</text>
      ))}
      {/* Core with shafts */}
      <rect x={core.x} y={core.y} width={core.w} height={core.h} fill={tok.core} opacity={0.75} />
      <text x={core.x + core.w / 2} y={b.y - 10} textAnchor="middle" className="stack-section-label">{coreLabel}</text>
      {scene.shafts.map((s) => (
        <motion.rect key={s.id} initial={false} animate={{ x: s.x, width: s.w }} transition={spring} y={s.y} height={s.h}
          fill="url(#shaft-hatch)" stroke={tok.shaftLine} strokeWidth={0.8}>
          <title>{`${s.use} shaft · ${s.area.toFixed(1)} m²/floor`}</title>
        </motion.rect>
      ))}
      {/* Ground line */}
      <line x1={0} x2={scene.width} y1={scene.groundY} y2={scene.groundY} stroke={tok.ground} strokeWidth={1.6} />
      {basement && <rect x={basement.x} y={basement.y + basement.h - 2} width={basement.w} height={4} fill={tok.slabEdge} />}
    </g>
  );
}

function Tile({ tile: p, opacity, pulse, pulseKey, name, unit, onSelect }: {
  tile: PlantTile; opacity: number; pulse: boolean; pulseKey: number; name: string; unit: string; onSelect: () => void;
}) {
  const { disc, tokens: tok, radius } = useTheme();
  const color = disc[p.discipline];
  const from = p.anchor ?? { x: p.x, y: p.y };
  const stroke = p.warn ? tok.warn : color;
  const label = p.tag ? `${name} ${p.tag}` : name;
  return (
    <motion.g
      initial={{ x: from.x, y: from.y, opacity: 0, scale: 0.7 }}
      animate={{ x: p.x, y: p.y, opacity, scale: 1 }}
      exit={{ x: from.x, y: from.y, opacity: 0, scale: 0.7 }}
      transition={spring}
      style={{ cursor: 'pointer', pointerEvents: opacity === 0 ? 'none' : 'auto' }}
      onClick={onSelect}
      className="stack-tile"
    >
      <title>{p.capacity ? `${label} · ${fmtNumber(p.capacity.value)} ${unit}` : label}</title>
      {pulse && (
        <motion.rect key={pulseKey} x={-3} y={-3} width={p.w + 6} height={p.h + 6} rx={radius.tile + 3} fill="none" stroke={color} strokeWidth={2}
          initial={{ opacity: 0.9, scale: 1 }} animate={{ opacity: 0, scale: 1.18 }} transition={{ duration: 0.9, ease: 'easeOut', delay: 0.25 }} />
      )}
      <rect width={p.w} height={p.h} rx={radius.tile} fill={tok.surface} filter="url(#tile-shadow)" />
      <rect width={p.w} height={p.h} rx={radius.tile} fill={alpha(p.warn ? tok.warn : color, 0.1)} stroke={stroke} strokeWidth={1.5} />
      <GlyphG id={p.icon} x={8} y={(p.h - 22) / 2} size={22} color={color} />
      <text x={36} y={p.capacity ? 17 : 24} className="tile-label">{label}</text>
      {p.capacity && (
        <text x={36} y={30} className="tile-sub">{`${fmtNumber(p.capacity.value)} ${unit}`}</text>
      )}
      {p.warn && <WarnBadge x={p.w - 10} y={-8} />}
    </motion.g>
  );
}

function WarnBadge({ x, y }: { x: number; y: number }) {
  const { tokens: tok } = useTheme();
  return (
    <g transform={`translate(${x},${y})`}>
      <circle cx={9} cy={9} r={9} fill={tok.warn} stroke={tok.surface} strokeWidth={2} />
      <text x={9} y={13.2} textAnchor="middle" className="warn-badge-text">!</text>
    </g>
  );
}

function Wells({ scene, warm, cold }: { scene: StackScene; warm: string; cold: string }) {
  const { disc, tokens: tok } = useTheme();
  const { x, yTop, yBottom } = scene.wells;
  const wells: [number, string, string][] = [[x - 22, disc.heating, warm], [x + 22, disc.cooling, cold]];
  return (
    <g>
      {wells.map(([wx, c, label]) => (
        <g key={label}>
          <line x1={wx} x2={wx} y1={yTop} y2={yBottom} stroke={c} strokeWidth={3} strokeLinecap="round" />
          <circle cx={wx} cy={yBottom} r={5} fill={tok.surface} stroke={c} strokeWidth={2} />
          <text x={wx + (wx < x ? -10 : 10)} y={yBottom + 4} textAnchor={wx < x ? 'end' : 'start'} className="stack-small">{label}</text>
        </g>
      ))}
    </g>
  );
}

/** Quiet stand-in for emission on non-typical floors: a thin line in the same lane. */
function TerminalHint({ run: r }: { run: TerminalRun }) {
  const { disc, tokens: tok } = useTheme();
  const c = r.warn ? tok.warn : disc[r.discipline];
  if (r.kind === 'air-cooling') return null;
  if (r.kind === 'facade-grilles') return <TerminalGlyph run={r} />;
  const lo = Math.min(r.x1, r.x2);
  const hi = Math.max(r.x1, r.x2);
  const y = r.kind === 'radiators' ? r.y + 10 : r.y;
  const w = r.kind === 'diffusers' ? 1.8 : 1.3;
  return <line x1={lo} x2={hi} y1={y} y2={y} stroke={c} strokeWidth={w} strokeLinecap="round" opacity={r.kind === 'diffusers' ? 0.8 : 0.55} />;
}

/** Emission/terminal pattern along a lane. Each kind has its own recognisable shape. */
function TerminalGlyph({ run: r }: { run: TerminalRun }) {
  const { disc, tokens: tok } = useTheme();
  const c = r.warn ? tok.warn : disc[r.discipline];
  const lo = Math.min(r.x1, r.x2);
  const hi = Math.max(r.x1, r.x2);
  const span = hi - lo;
  const every = (step: number, inset = step / 2) => {
    const xs: number[] = [];
    for (let x = lo + inset; x < hi - 4; x += step) xs.push(x);
    return xs;
  };
  const facadeX = r.facade < 0 ? lo : hi;
  switch (r.kind) {
    case 'diffusers':
      return (
        <g>
          <line x1={lo} x2={hi} y1={r.y} y2={r.y} stroke={c} strokeWidth={2.4} strokeLinecap="round" />
          {every(56).map((x) => <path key={x} d={`M${x - 6} ${r.y + 1}h12l-3 5h-6z`} fill={c} />)}
        </g>
      );
    case 'air-cooling':
      return <g>{every(28, 20).map((x) => <circle key={x} cx={x} cy={r.y + 9} r={1.8} fill={c} />)}</g>;
    case 'facade-grilles':
      return (
        <g>
          {[0, 5, 10].map((d) => (
            <line key={d} x1={facadeX - r.facade * 3} x2={facadeX - r.facade * 3} y1={r.y + d - 2} y2={r.y + d + 2} stroke={c} strokeWidth={2.2} strokeLinecap="round" />
          ))}
          <path d={`M${facadeX - r.facade * 10} ${r.y + 5}h${-r.facade * 30}`} stroke={c} strokeWidth={1.4} strokeDasharray="3 3" />
        </g>
      );
    case 'ceiling-panels':
      return <g>{every(44).map((x) => <rect key={x} x={x - 17} y={r.y - 1.5} width={34} height={3} rx={1.5} fill={c} opacity={0.75} />)}</g>;
    case 'fan-coils':
      return (
        <g>
          <line x1={lo} x2={hi} y1={r.y} y2={r.y} stroke={c} strokeWidth={1.2} opacity={0.6} />
          {every(Math.max(70, span / 4)).map((x) => <rect key={x} x={x - 10} y={r.y - 4} width={20} height={9} rx={2} fill={tok.surface} stroke={c} strokeWidth={1.6} />)}
        </g>
      );
    case 'floor-heating': {
      let d = `M${lo + 4} ${r.y}`;
      for (let x = lo + 4; x < hi - 8; x += 12) d += ` q3 -4 6 0 t6 0`;
      return <path d={d} fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round" />;
    }
    case 'radiators': {
      const rx = r.facade < 0 ? lo + 8 : hi - 34;
      return (
        <g>
          <line x1={lo} x2={hi} y1={r.y + 10} y2={r.y + 10} stroke={c} strokeWidth={1.2} opacity={0.6} />
          <rect x={rx} y={r.y - 2} width={26} height={12} rx={2} fill={tok.surface} stroke={c} strokeWidth={1.8} />
          {[7, 13, 19].map((dx) => <line key={dx} x1={rx + dx} x2={rx + dx} y1={r.y} y2={r.y + 8} stroke={c} strokeWidth={1.2} />)}
        </g>
      );
    }
  }
}
