import { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { DISCIPLINE_NAMES } from '@mcd/core';
import { layoutChains, layoutTopology } from '@mcd/render';
import { useConcept, useView } from '../state/store';
import { useT, type StringKey } from '../i18n';
import { DISCIPLINE_COLOR, TOKENS, alpha } from '../theme';
import { GlyphG } from '../icons/glyphs';
import { fmtNumber } from '../format';

const spring = { type: 'spring', stiffness: 240, damping: 30 } as const;

export function Drawer() {
  const { view, setView } = useView();
  const t = useT();
  return (
    <section className={`drawer ${view.drawerOpen ? '' : 'drawer-closed'}`}>
      <div className="drawer-tabs">
        {(['chain', 'topology'] as const).map((tab) => (
          <button key={tab} className={view.drawerTab === tab ? 'on' : ''} onClick={() => setView({ drawerTab: tab, drawerOpen: true })}>
            {t(tab === 'chain' ? 'drawer.chain' : 'drawer.topology')}
          </button>
        ))}
        <button className="icon-btn drawer-toggle" onClick={() => setView({ drawerOpen: !view.drawerOpen })}
          title={t(view.drawerOpen ? 'drawer.collapse' : 'drawer.expand')}>
          <motion.span animate={{ rotate: view.drawerOpen ? 0 : 180 }} style={{ display: 'inline-flex' }}><ChevronDown size={16} /></motion.span>
        </button>
      </div>
      {view.drawerOpen && (
        <div className="drawer-body">
          {view.drawerTab === 'chain' ? <ChainView /> : <TopologyView />}
        </div>
      )}
    </section>
  );
}

function ChainView() {
  const { derived } = useConcept();
  const { view } = useView();
  const t = useT();
  const warnTargets = useMemo(() => new Set(derived.warnings.flatMap((w) => w.targets)), [derived.warnings]);
  const scene = useMemo(() => layoutChains(derived.chains, warnTargets), [derived.chains, warnTargets]);
  return (
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`} className="drawer-svg" preserveAspectRatio="xMidYMid meet">
      {scene.columns.map((c) => (
        <text key={c.stage} x={c.x + c.w / 2} y={12} textAnchor="middle" className="col-label">{t(`chain.${c.stage}` as StringKey)}</text>
      ))}
      {scene.rows.map((r) => (
        <g key={r.discipline} opacity={view.layers[r.discipline] ? 1 : 0.25}>
          <circle cx={10} cy={r.y + r.h / 2} r={4} fill={DISCIPLINE_COLOR[r.discipline]} />
          <text x={22} y={r.y + r.h / 2 + 4} className="row-label">{t.text(DISCIPLINE_NAMES[r.discipline])}</text>
        </g>
      ))}
      {scene.arrows.map((a) => (
        <g key={a.id} opacity={(a.dim ? 0.25 : 1) * (view.layers[a.discipline] ? 1 : 0.25)}>
          <line x1={a.x1} x2={a.x2 - 4} y1={a.y} y2={a.y} stroke={DISCIPLINE_COLOR[a.discipline]} strokeWidth={1.8} />
          <path d={`M${a.x2 - 6} ${a.y - 4}l5 4-5 4`} fill="none" stroke={DISCIPLINE_COLOR[a.discipline]} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      {scene.blocks.map((b) => {
        const c = DISCIPLINE_COLOR[b.discipline];
        const stroke = b.warn ? TOKENS.warn : b.empty ? TOKENS.line : c;
        return (
          <g key={b.id} transform={`translate(${b.x},${b.y})`} opacity={view.layers[b.discipline] ? 1 : 0.25}>
            <rect width={b.w} height={b.h} rx={9} fill={b.empty ? 'transparent' : b.warn ? alpha(TOKENS.warn, 0.1) : alpha(c, 0.08)}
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
            {b.warn && (
              <g transform={`translate(${b.w - 10},-8)`}>
                <circle cx={9} cy={9} r={9} fill={TOKENS.warn} stroke="#fff" strokeWidth={2} />
                <text x={9} y={13.2} textAnchor="middle" className="warn-badge-text">!</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function TopologyView() {
  const { derived } = useConcept();
  const { view } = useView();
  const t = useT();
  const warnTargets = useMemo(() => new Set(derived.warnings.flatMap((w) => w.targets)), [derived.warnings]);
  const scene = useMemo(() => layoutTopology(derived.topology, 1000, warnTargets), [derived.topology, warnTargets]);
  const c = DISCIPLINE_COLOR.electrical;
  return (
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`} className="drawer-svg" preserveAspectRatio="xMidYMid meet"
      opacity={view.layers.electrical ? 1 : 0.3}>
      <AnimatePresence>
        {scene.edges.map((e) => {
          const d = `M${e.points.map((p) => p.join(' ')).join(' L')}`;
          return (
            <motion.path key={e.id} initial={{ d, opacity: 0 }} animate={{ d, opacity: 1 }} exit={{ opacity: 0 }} transition={spring}
              fill="none" stroke={c} strokeWidth={1.6} strokeLinejoin="round" />
          );
        })}
      </AnimatePresence>
      <AnimatePresence>
        {scene.boxes.map((b) => {
          const n = b.node;
          const stroke = b.warn ? TOKENS.warn : c;
          const label = n.tag ? `${t.text(n.label)} ${n.tag}` : t.text(n.label);
          const leaf = n.kind === 'sub-panel' || n.kind === 'mcc';
          return (
            <motion.g key={b.id} initial={{ x: b.x, y: b.y + 20, opacity: 0 }} animate={{ x: b.x, y: b.y, opacity: 1 }}
              exit={{ opacity: 0, y: b.y + 20 }} transition={spring}>
              <rect width={b.w} height={b.h} rx={9} fill="#fff" stroke={stroke} strokeWidth={1.5} />
              <rect width={b.w} height={b.h} rx={9} fill={alpha(b.warn ? TOKENS.warn : c, 0.08)} />
              <GlyphG id={n.icon} x={leaf ? 6 : 9} y={(b.h - 20) / 2} size={20} color={c} />
              <text x={leaf ? 30 : 36} y={n.capacity ? 18 : 26} className="block-label">{label}</text>
              {n.capacity && <text x={leaf ? 30 : 36} y={32} className="block-sub">{`${fmtNumber(n.capacity.value)} ${t(`unit.${n.capacity.unit}`)}`}</text>}
              {b.warn && (
                <g transform={`translate(${b.w - 10},-8)`}>
                  <circle cx={9} cy={9} r={9} fill={TOKENS.warn} stroke="#fff" strokeWidth={2} />
                  <text x={9} y={13.2} textAnchor="middle" className="warn-badge-text">!</text>
                </g>
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </svg>
  );
}
