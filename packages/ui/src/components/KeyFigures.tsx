import { useEffect, useRef, useState } from 'react';
import type { DisciplineId, ProjectInputs, Quantity, Unit } from '@mcd/core';
import { useConcept, useStore } from '../state/store';
import { useT, type StringKey } from '../i18n';
import { alpha, useTheme } from '../theme';
import { fmtNumber } from '../format';
import { useAnimatedNumber } from './useAnimatedNumber';

/** Key figures strip: project inputs, central capacities, space claims. */
export function KeyFigures() {
  const { project, derived } = useConcept();
  const store = useStore();
  const t = useT();
  const q = derived.quantities;
  const sum = (...qs: Quantity[]) => ({ value: qs.reduce((s, x) => s + x.value, 0), overridden: qs.some((x) => x.overridden) });
  const setInput = (key: keyof ProjectInputs) => (v: number) => store.dispatch({ type: 'setInput', key, value: v });

  return (
    <div className="kf">
      <div className="kf-group">
        <div className="kf-group-label">{t('kf.inputs')}</div>
        <div className="kf-items">
          <InputFigure label={t('kf.floorArea')} value={project.inputs.grossFloorArea} unit="m²" onCommit={setInput('grossFloorArea')} hint={t('kf.clickToEdit')} />
          <InputFigure label={t('kf.people')} value={project.inputs.occupants} unit="" onCommit={setInput('occupants')} hint={t('kf.clickToEdit')} />
        </div>
      </div>
      <div className="kf-group">
        <div className="kf-group-label">{t('kf.capacities')}</div>
        <div className="kf-items">
          <Figure label="kf.supplyAir" discipline="ventilation" q={q['vent.airflow']} />
          <Figure label="kf.heating" discipline="heating" q={q['heat.capacity']} />
          <Figure label="kf.cooling" discipline="cooling" q={q['cool.capacity']} />
          <Figure label="kf.electrical" discipline="electrical" q={q['elec.demand']} />
        </div>
      </div>
      <div className="kf-group">
        <div className="kf-group-label">{t('kf.spaceClaims')}</div>
        <div className="kf-items">
          <Figure label="kf.plantRooms" unit="m2" {...sum(q['vent.plantArea'], q['heat.plantArea'], q['cool.plantArea'], q['elec.plantArea'])} />
          <Figure label="kf.shafts" unit="m2/floor" decimals={1} {...sum(q['vent.shaftArea'], q['hydronic.shaftArea'], q['elec.shaftArea'])} />
        </div>
      </div>
    </div>
  );
}

function Figure(props: {
  label: StringKey; discipline?: DisciplineId; q?: Quantity; value?: number; overridden?: boolean; unit?: Unit; decimals?: number;
}) {
  const { disc } = useTheme();
  const t = useT();
  const value = props.q?.value ?? props.value ?? 0;
  const overridden = props.q?.overridden ?? props.overridden ?? false;
  const unit = props.q?.unit ?? props.unit ?? 'pcs';
  const shown = useAnimatedNumber(value);
  const flash = useFlash(value);
  const color = props.discipline ? disc[props.discipline] : undefined;
  return (
    <div className={`kf-item ${flash ? 'kf-flash' : ''}`} title={overridden && props.q ? `${t('panel.calculated')}: ${fmtNumber(props.q.calculated)}` : undefined}>
      <div className="kf-label">
        {color && <i className="dot" style={{ background: color }} />}
        {t(props.label)}
      </div>
      <div className="kf-value" style={overridden && color ? { color } : undefined}>
        {fmtNumber(shown, props.decimals ?? 0)}
        <span className="kf-unit">{t(`unit.${unit}`)}</span>
        {overridden && <span className="kf-pen" style={color ? { color, background: alpha(color, 0.12) } : undefined}>✎</span>}
      </div>
    </div>
  );
}

function InputFigure({ label, value, unit, onCommit, hint }: { label: string; value: number; unit: string; onCommit: (v: number) => void; hint: string }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const shown = useAnimatedNumber(value);
  const commit = () => {
    const v = Number(draft.replace(/\s/g, ''));
    if (Number.isFinite(v) && v > 0) onCommit(Math.round(v));
    setEditing(false);
  };
  return (
    <div className="kf-item kf-input" title={hint} onClick={() => { if (!editing) { setDraft(String(value)); setEditing(true); } }}>
      <div className="kf-label">{label}</div>
      <div className="kf-value">
        {editing ? (
          <input autoFocus className="kf-edit" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
            onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }} />
        ) : (
          fmtNumber(shown)
        )}
        {unit && <span className="kf-unit">{unit}</span>}
      </div>
    </div>
  );
}

/** True for a moment after `value` changes. */
export function useFlash(value: unknown, ms = 900): boolean {
  const [on, setOn] = useState(false);
  const prev = useRef(value);
  useEffect(() => {
    if (prev.current === value) return;
    prev.current = value;
    setOn(true);
    const id = setTimeout(() => setOn(false), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return on;
}
