import { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { DISCIPLINE_NAMES } from '@mcd/core';
import { layoutChains, layoutTopology } from '@mcd/render';
import { useConcept, useView } from '../state/store';
import { useT, type StringKey } from '../i18n';
import { alpha, useTheme } from '../theme';
import { GlyphG } from '../icons/glyphs';
import { fmtNumber } from '../format';

const spring = { type: 'spring', stiffness: 240, damping: 30 } as const;

/** Bottom drawer: the secondary view of the selected discipline (energy chain, or the electrical topology). */
export function Drawer() {
  const { disc } = useTheme();
  const { view, setView } = useView();
  const t = useT();
  const d = view.selected;
  const electrical = d === 'electrical';
  return (
    <section className={`drawer ${view.drawerOpen ? '' : 'drawer-closed'}`}>
      <button className="drawer-head" onClick={() => setView({ drawerOpen: !view.drawerOpen })}
        title={t(view.drawerOpen ? 'drawer.collapse' : 'drawer.expand')}>
        <i className="dot" style={{ background: disc[d] }} />
        <span className="drawer-title">{t(electrical ? 'drawer.topology' : 'drawer.chain')}</span>
        <span className="drawer-sub">{t.text(DISCIPLINE_NAMES[d])}</span>
        <motion.span className="drawer-chevron" animate={{ rotate: view.drawerOpen ? 0 : 180 }}><ChevronDown size={16} /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {view.drawerOpen && (
          <motion.div className="drawer-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }}>
            {electrical ? <TopologyView /> : <ChainView />}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function ChainView() {
  const { disc, tokens: tok, radius } = useTheme();
  const { derived } = useConcept();
  const { view } = useView();
  const t = useT();
  const warnTargets = useMemo(() => new Set(derived.warnings.flatMap((w) => w.targets)), [derived.warnings]);
  const chains = useMemo(() => derived.chains.filter((c) => c.discipline === view.selected), [derived.chains, view.selected]);
  const scene = useMemo(() => layoutChains(chains, warnTargets), [chains, warnTargets]);
  return (
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`} className="drawer-svg" style={{ maxHeight: scene.height }} preserveAspectRatio="xMidYMin meet">
      {scene.columns.map((c) => (
        <text key={c.stage} x={c.x + c.w / 2} y={11} textAnchor="middle" className="col-label">{t(`chain.${c.stage}` as StringKey)}</text>
      ))}
      {scene.labelWidth > 0 && scene.rows.map((r) => (
        <g key={r.discipline}>
          <circle cx={10} cy={r.y + r.h / 2} r={4} fill={disc[r.discipline]} />
          <text x={22} y={r.y + r.h / 2 + 4} className="row-label">{t.text(DISCIPLINE_NAMES[r.discipline])}</text>
        </g>
      ))}
      {scene.arrows.map((a) => (
        <g key={a.id} opacity={a.dim ? 0.25 : 1}>
          <line x1={a.x1} x2={a.x2 - 4} y1={a.y} y2={a.y} stroke={disc[a.discipline]} strokeWidth={1.8} />
          <path d={`M${a.x2 - 6} ${a.y - 4}l5 4-5 4`} fill="none" stroke={disc[a.discipline]} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      {scene.blocks.map((b) => {
        const c = disc[b.discipline];
        const stroke = b.warn ? tok.warn : b.empty ? tok.line : c;
        return (
          <g key={b.id} transform={`translate(${b.x},${b.y})`}>
            <rect width={b.w} height={b.h} rx={radius.tile} fill={b.empty ? 'transparent' : b.warn ? alpha(tok.warn, 0.1) : alpha(c, 0.08)}
              stroke={stroke} strokeWidth={1.4} strokeDasharray={b.empty ? '4 4' : undefined} />
            <AnimatePresence mode="wait">
              <motion.g key={`${b.icon}-${b.label.en}-${b.detail ?? ''}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                {!b.empty && <GlyphG id={b.icon} x={9} y={(b.h - 22) / 2} size={22} color={c} />}
                <text x={b.empty ? b.w / 2 : 38} y={b.detail ? 18 : 25} textAnchor={b.empty ? 'middle' : 'start'} className={b.empty ? 'block-empty' : 'block-label'}>
                  {t.text(b.label)}
                </text>
                {b.detail && <text x={38} y={32} className="block-sub">{b.detail}</text>}
              </motion.g>
            </AnimatePresence>
            {b.warn && <Badge x={b.w - 10} y={-8} />}
          </g>
        );
      })}
    </svg>
  );
}

function TopologyView() {
  const { disc, tokens: tok, radius } = useTheme();
  const { derived } = useConcept();
  const t = useT();
  const warnTargets = useMemo(() => new Set(derived.warnings.flatMap((w) => w.targets)), [derived.warnings]);
  const scene = useMemo(() => layoutTopology(derived.topology, 900, warnTargets), [derived.topology, warnTargets]);
  const c = disc.electrical;
  return (
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`} className="drawer-svg" style={{ maxHeight: scene.height }} preserveAspectRatio="xMidYMin meet">
      <AnimatePresence>
        {scene.edges.map((e) => {
          const d = `M${e.points.map((p) => p.join(' ')).join(' L')}`;
          return (
            <motion.path key={e.id} initial={{ d, opacity: 0 }} animate={{ d, opacity: 1 }} exit={{ opacity: 0 }} transition={spring}
              fill="none" stroke={c} strokeWidth={1.5} strokeLinejoin="round" />
          );
        })}
      </AnimatePresence>
      <AnimatePresence>
        {scene.boxes.map((b) => {
          const n = b.node;
          const stroke = b.warn ? tok.warn : c;
          const leaf = n.kind === 'sub-panel' || n.kind === 'mcc';
          const label = leaf && n.tag ? n.tag : t.text(n.label);
          const cap = n.capacity ? `${fmtNumber(n.capacity.value)} ${t(`unit.${n.capacity.unit}`)}` : '';
          return (
            <motion.g key={b.id} initial={{ x: b.x, y: b.y + 14, opacity: 0 }} animate={{ x: b.x, y: b.y, opacity: 1 }}
              exit={{ opacity: 0, y: b.y + 14 }} transition={spring}>
              <title>{n.tag ? `${t.text(n.label)} ${n.tag}${cap ? ` · ${cap}` : ''}` : `${label}${cap ? ` · ${cap}` : ''}`}</title>
              <rect width={b.w} height={b.h} rx={radius.tile} fill={tok.surface} stroke={stroke} strokeWidth={1.4} />
              <rect width={b.w} height={b.h} rx={radius.tile} fill={alpha(b.warn ? tok.warn : c, 0.08)} />
              <GlyphG id={n.icon} x={leaf ? 5 : 8} y={(b.h - (leaf ? 16 : 18)) / 2} size={leaf ? 16 : 18} color={c} />
              <text x={leaf ? 24 : 32} y={cap ? 15 : 21} className={leaf ? 'topo-leaf-label' : 'block-label'}>{label}</text>
              {cap && <text x={leaf ? 24 : 32} y={27} className={leaf ? 'topo-leaf-sub' : 'block-sub'}>{cap}</text>}
              {b.warn && <Badge x={b.w - 10} y={-8} />}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </svg>
  );
}

function Badge({ x, y }: { x: number; y: number }) {
  const { tokens: tok } = useTheme();
  return (
    <g transform={`translate(${x},${y})`}>
      <circle cx={9} cy={9} r={9} fill={tok.warn} stroke={tok.surface} strokeWidth={2} />
      <text x={9} y={13.2} textAnchor="middle" className="warn-badge-text">!</text>
    </g>
  );
}
