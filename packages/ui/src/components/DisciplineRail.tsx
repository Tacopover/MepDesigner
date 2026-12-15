import { DISCIPLINES, DISCIPLINE_NAMES } from '@mcd/core';
import { useConcept, useView } from '../state/store';
import { useT } from '../i18n';
import { DISCIPLINE_COLOR, alpha } from '../theme';
import { DISCIPLINE_ICON } from './DecisionPanel';

/** Left rail: pick the discipline to edit. */
export function DisciplineRail() {
  const { view, setView } = useView();
  const { derived } = useConcept();
  const t = useT();
  return (
    <nav className="rail">
      {DISCIPLINES.map((d) => {
        const Icon = DISCIPLINE_ICON[d];
        const on = view.selected === d;
        const color = DISCIPLINE_COLOR[d];
        const warn = derived.warnings.some((w) => w.discipline === d);
        return (
          <button key={d} className={`rail-item ${on ? 'on' : ''}`}
            onClick={() => setView({ selected: d, drawerTab: d === 'electrical' ? 'topology' : 'chain' })}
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

/** Layer toggles floating on the canvas. */
export function LayerChips() {
  const { view, setView } = useView();
  const t = useT();
  return (
    <div className="layer-chips">
      <span className="muted-label">{t('rail.layers')}</span>
      {DISCIPLINES.map((d) => {
        const on = view.layers[d];
        return (
          <button key={d} className={`chip ${on ? '' : 'chip-off'}`}
            onClick={() => setView({ layers: { ...view.layers, [d]: !on } })}>
            <i className="dot" style={on ? { background: DISCIPLINE_COLOR[d] } : undefined} />
            {t.text(DISCIPLINE_NAMES[d])}
          </button>
        );
      })}
    </div>
  );
}
