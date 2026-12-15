import { useEffect } from 'react';
import { Copy, Columns2, Palette, Redo2, Undo2, TriangleAlert, CircleCheck } from 'lucide-react';
import { useConcept, useStore, useView } from '../state/store';
import { useT } from '../i18n';
import { BrandMark } from './BrandMark';

export function TopBar() {
  const { project, derived, canUndo, canRedo } = useConcept();
  const store = useStore();
  const { view, setView } = useView();
  const t = useT();
  const n = derived.warnings.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement).tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); store.undo(); }
      else if ((k === 'z' && e.shiftKey) || k === 'y') { e.preventDefault(); store.redo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [store]);

  return (
    <header className="topbar">
      <BrandMark />
      <div className="project-chip">
        <span className="project-name">{project.name}</span>
        <span className="template-chip">{t('app.template')}</span>
      </div>

      <div className="topbar-center">
        <span className="muted-label">{t('top.variant')}</span>
        <div className="segmented">
          {project.variants.map((v) => (
            <button key={v.id} className={v.id === project.activeVariantId ? 'on' : ''}
              onClick={() => store.dispatch({ type: 'switchVariant', variantId: v.id })}>{v.name}</button>
          ))}
        </div>
        <button className="ghost-btn" onClick={() => store.dispatch({ type: 'duplicateVariant' })} title={t('top.duplicate')}>
          <Copy size={15} /> {t('top.duplicate')}
        </button>
        <button className="ghost-btn" disabled title={t('top.compareSoon')}><Columns2 size={15} /> {t('top.compare')}</button>
      </div>

      <div className="topbar-right">
        <div className="icon-group">
          <button className="icon-btn" disabled={!canUndo} onClick={() => store.undo()} title={t('top.undo')}><Undo2 size={17} /></button>
          <button className="icon-btn" disabled={!canRedo} onClick={() => store.redo()} title={t('top.redo')}><Redo2 size={17} /></button>
        </div>
        <button className={`issues ${n ? 'issues-on' : ''}`}
          onClick={() => { const w = derived.warnings[0]; if (w) setView({ selected: w.discipline }); }}>
          {n ? <TriangleAlert size={15} strokeWidth={2.2} /> : <CircleCheck size={15} />}
          {n ? t('top.issues', { n }) : t('top.noIssues')}
        </button>
        <button className={`icon-btn ${view.styleOpen ? 'on' : ''}`} onClick={() => setView({ styleOpen: !view.styleOpen })} title={t('style.open')}>
          <Palette size={17} />
        </button>
        <div className="segmented small" aria-label={t('top.language')}>
          {(['en', 'nl'] as const).map((l) => (
            <button key={l} className={view.locale === l ? 'on' : ''} onClick={() => setView({ locale: l })}>{l.toUpperCase()}</button>
          ))}
        </div>
      </div>
    </header>
  );
}
