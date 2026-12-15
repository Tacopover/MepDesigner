import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, RotateCcw, TriangleAlert, Wind, Flame, Snowflake, Zap } from 'lucide-react';
import {
  DISCIPLINE_NAMES, decisionsFor, warningsIfChosen,
  type DecisionDef, type DisciplineId, type OptionDef, type Quantity,
} from '@mcd/core';
import { useConcept, useStore, useView } from '../state/store';
import { useT } from '../i18n';
import { alpha, useTheme } from '../theme';
import { Glyph } from '../icons/glyphs';
import { decimalsFor, fmtNumber } from '../format';

export const DISCIPLINE_ICON: Record<DisciplineId, typeof Wind> = {
  ventilation: Wind, heating: Flame, cooling: Snowflake, electrical: Zap,
};

/** Right-hand panel: decision cards of the selected discipline, then assumptions (progressive disclosure). */
export function DecisionPanel() {
  const { disc } = useTheme();
  const { view } = useView();
  const t = useT();
  const d = view.selected;
  const Icon = DISCIPLINE_ICON[d];
  const color = disc[d];
  return (
    <aside className="panel">
      <AnimatePresence mode="wait">
        <motion.div key={d} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }}>
          <header className="panel-head">
            <span className="panel-icon" style={{ background: alpha(color, 0.12), color }}><Icon size={20} strokeWidth={1.9} /></span>
            <h2>{t.text(DISCIPLINE_NAMES[d])}</h2>
          </header>
          {decisionsFor(d).map((dec) => <DecisionGroup key={dec.key} def={dec} />)}
          <Assumptions discipline={d} />
        </motion.div>
      </AnimatePresence>
    </aside>
  );
}

function DecisionGroup({ def }: { def: DecisionDef }) {
  const { project, variant, derived } = useConcept();
  const store = useStore();
  const t = useT();
  const current = (variant.choices[def.discipline] as unknown as Record<string, string>)[def.key];
  const applies = def.appliesWhen ? def.appliesWhen(variant.choices) : true;
  const warning = derived.warnings.find((w) => w.discipline === def.discipline && w.decisionKey === def.key);
  return (
    <section className={`decision ${applies ? '' : 'decision-na'}`}>
      <div className="decision-label">{t.text(def.label)}</div>
      {!applies && <div className="decision-na-note">{t('panel.notApplicable')}</div>}
      <div className="cards">
        {def.options.map((o) => (
          <OptionCard key={o.id} def={def} option={o} selected={o.id === current} disabled={!applies}
            warnsIfChosen={o.id !== current && applies && warningsIfChosen(project, def.discipline, def.key, o.id).length > 0}
            warnNow={o.id === current && !!warning}
            onPick={() => store.dispatch({ type: 'setChoice', discipline: def.discipline, key: def.key, value: o.id })} />
        ))}
      </div>
      <AnimatePresence>
        {warning && applies && (
          <motion.div className="rule-warning" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <TriangleAlert size={15} strokeWidth={2.2} />
            <span>{t.text(warning.message)}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function OptionCard({ def, option: o, selected, disabled, warnsIfChosen, warnNow, onPick }: {
  def: DecisionDef; option: OptionDef; selected: boolean; disabled: boolean; warnsIfChosen: boolean; warnNow: boolean; onPick: () => void;
}) {
  const { disc, tokens: tok } = useTheme();
  const t = useT();
  const { setView } = useView();
  const color = disc[def.discipline];
  const accent = warnNow ? tok.warn : color;
  return (
    <motion.button
      layout="position"
      className={`card ${selected ? 'card-selected' : ''}`}
      style={selected ? { borderColor: accent, boxShadow: `inset 0 0 0 1px ${accent}` } : undefined}
      disabled={disabled}
      onClick={onPick}
      onMouseEnter={() => setView({ hovered: def.discipline })}
      onMouseLeave={() => setView({ hovered: null })}
      whileTap={{ scale: 0.97 }}
      title={o.placeholder ? t('panel.placeholderContent') : undefined}
    >
      <div className="card-top">
        <span className="card-glyph" style={{ background: alpha(selected ? color : tok.ink3, 0.1) }}>
          <Glyph id={o.icon} size={22} color={selected ? color : tok.ink2} />
        </span>
        {selected && !warnNow && <span className="card-check" style={{ background: color }}><Check size={12} strokeWidth={3} /></span>}
        {(warnNow || warnsIfChosen) && (
          <span className={`card-warn ${warnsIfChosen ? 'card-warn-soft' : ''}`} title={t('panel.wouldWarn')}>!</span>
        )}
      </div>
      <div className="card-title">{t.text(o.label)}</div>
      <ul className="card-points">
        {o.pros.map((p, i) => <li key={`p${i}`} className="pro">{t.text(p)}</li>)}
        {o.cons.map((p, i) => <li key={`c${i}`} className="con">{t.text(p)}</li>)}
      </ul>
    </motion.button>
  );
}

const QUANTITIES_BY_DISCIPLINE: Record<DisciplineId, Quantity['id'][]> = {
  ventilation: ['vent.airflow', 'vent.ahuCount', 'vent.plantArea', 'vent.shaftArea'],
  heating: ['heat.capacity', 'heat.flow', 'heat.plantArea', 'hydronic.shaftArea'],
  cooling: ['cool.capacity', 'cool.plantArea'],
  electrical: ['elec.demand', 'elec.transformer', 'elec.plantArea', 'elec.shaftArea'],
};

function Assumptions({ discipline }: { discipline: DisciplineId }) {
  const [open, setOpen] = useState(false);
  const { derived } = useConcept();
  const t = useT();
  return (
    <section className="assumptions">
      <button className="assumptions-toggle" onClick={() => setOpen(!open)}>
        <motion.span animate={{ rotate: open ? 0 : -90 }} style={{ display: 'inline-flex' }}><ChevronDown size={16} /></motion.span>
        {t('panel.assumptions')}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
            <div className="assumptions-note">{t('panel.placeholderNote')}</div>
            {QUANTITIES_BY_DISCIPLINE[discipline].map((id) => <QuantityRow key={id} q={derived.quantities[id]} />)}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function QuantityRow({ q }: { q: Quantity }) {
  const { disc } = useTheme();
  const store = useStore();
  const t = useT();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const color = disc[q.discipline];
  const dec = decimalsFor(q.unit);
  const commit = () => {
    const v = Number(draft.replace(',', '.').replace(/\s/g, ''));
    if (Number.isFinite(v) && v >= 0) store.dispatch({ type: 'setOverride', quantity: q.id, value: v });
    setEditing(false);
  };
  return (
    <div className="q-row">
      <span className="q-label">{t.text(q.label)}</span>
      <span className="q-value">
        {editing ? (
          <input autoFocus className="q-edit" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
            onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }} />
        ) : (
          <button className="q-btn" title={t('panel.edit')} onClick={() => { setDraft(String(q.value)); setEditing(true); }}
            style={q.overridden ? { color } : undefined}>
            {fmtNumber(q.value, dec)} <small>{t(`unit.${q.unit}`)}</small>
            {q.overridden && <span className="kf-pen" style={{ color, background: alpha(color, 0.12) }}>✎</span>}
          </button>
        )}
        {q.overridden && (
          <button className="q-reset" title={`${t('panel.reset')} (${fmtNumber(q.calculated, dec)})`}
            onClick={() => store.dispatch({ type: 'setOverride', quantity: q.id, value: undefined })}>
            <RotateCcw size={13} />
          </button>
        )}
      </span>
      {q.overridden && <span className="q-calc">{t('panel.calculated')}: {fmtNumber(q.calculated, dec)}</span>}
    </div>
  );
}
