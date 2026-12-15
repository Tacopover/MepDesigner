import { DISCIPLINES, DISCIPLINE_NAMES } from '@mcd/core';
import { isVisible, useConcept, useView } from '../state/store';
import { useT } from '../i18n';
import { alpha, useTheme } from '../theme';
import { DISCIPLINE_ICON } from './DecisionPanel';

/** Left rail: pick the discipline to edit. */
export function DisciplineRail() {
  const { disc } = useTheme();
  const { view, setView } = useView();
  const { derived } = useConcept();
  const t = useT();
  return (
    <nav className="rail">
      {DISCIPLINES.map((d) => {
        const Icon = DISCIPLINE_ICON[d];
        const on = view.selected === d;
        const color = disc[d];
        const warn = derived.warnings.some((w) => w.discipline === d);
        return (
          <button key={d} className={`rail-item ${on ? 'on' : ''}`}
            onClick={() => setView({ selected: d })}
            onMouseEnter={() => setView({ hovered: d })} onMouseLeave={() => setView({ hovered: null })}>
            <span className="rail-icon" style={on ? { background: alpha(color, 0.14), color } : { color }}>
              <Icon size={22} strokeWidth={1.8} />
              {warn && <i className="rail-warn" />}
            </span>
            <span className="rail-label">{t.text(DISCIPLINE_NAMES[d])}</span>
            {on && <span className="rail-bar" style={{ background: color }} />}
          </button>
        );
      })}
    </nav>
  );
}

/**
 * Layer controls floating on the canvas. "All" shows every discipline (chips toggle layers);
 * "Selected" shows only the selected discipline (chips then switch the selection).
 */
export function LayerChips() {
  const { disc } = useTheme();
  const { view, setView } = useView();
  const t = useT();
  return (
    <div className="layer-chips">
      <span className="muted-label">{t('rail.layers')}</span>
      <div className="segmented small">
        <button className={view.focus ? '' : 'on'} onClick={() => setView({ focus: false })}>{t('rail.showAll')}</button>
        <button className={view.focus ? 'on' : ''} onClick={() => setView({ focus: true })}>{t('rail.showSelected')}</button>
      </div>
      {DISCIPLINES.map((d) => {
        const on = isVisible(view, d);
        return (
          <button key={d} className={`chip ${on ? '' : 'chip-off'}`}
            onClick={() => (view.focus ? setView({ selected: d }) : setView({ layers: { ...view.layers, [d]: !view.layers[d] } }))}>
            <i className="dot" style={on ? { background: disc[d] } : undefined} />
            {t.text(DISCIPLINE_NAMES[d])}
          </button>
        );
      })}
    </div>
  );
}
