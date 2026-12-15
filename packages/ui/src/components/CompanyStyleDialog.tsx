import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, ImageUp, RotateCcw, TriangleAlert, Type, Upload, X } from 'lucide-react';
import { DISCIPLINES, DISCIPLINE_NAMES, type DisciplineId } from '@mcd/core';
import { useView } from '../state/store';
import { useT, type StringKey } from '../i18n';
import {
  DEFAULT_DISCIPLINE_COLORS, DEFAULT_STYLE, FONT_OPTIONS, colorClashes, fontStack, isBundledFont, normalizeHex, parseStyle,
  useThemeApi,
} from '../theme';
import { DISCIPLINE_ICON } from './DecisionPanel';

const LOGO_MAX = 512 * 1024;
const FONT_MAX = 2 * 1024 * 1024;
const BRAND_PRESETS = ['#0F2238', '#111111', '#1F4D3A', '#7A1F2B', '#0B5563', '#2B3A8C', '#5A3E8C', '#B4501E'];

/**
 * Company style: a side sheet (not modal) so every change previews live on the real screen behind it.
 * Rules warn, never block: discipline colours that are too alike get a hint, nothing is refused.
 */
export function CompanyStyleDialog() {
  const { view, setView } = useView();
  const close = () => setView({ styleOpen: false });
  useEffect(() => {
    if (!view.styleOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setView({ styleOpen: false }); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view.styleOpen, setView]);
  return (
    <AnimatePresence>
      {view.styleOpen && (
        <motion.aside className="style-sheet" role="dialog" aria-label="Company style"
          initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ duration: 0.2 }}>
          <StyleForm onClose={close} />
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function StyleForm({ onClose }: { onClose: () => void }) {
  const { style, setStyle, replaceStyle, saveError } = useThemeApi();
  const t = useT();
  const [notice, setNotice] = useState<string | null>(null);
  const logoInput = useRef<HTMLInputElement>(null);
  const fontInput = useRef<HTMLInputElement>(null);
  const importInput = useRef<HTMLInputElement>(null);

  const readFile = (file: File, max: number, then: (dataUrl: string) => void) => {
    if (file.size > max) { setNotice(t('style.tooLarge', { max: Math.round(max / 1024) })); return; }
    const r = new FileReader();
    r.onload = () => { setNotice(null); then(String(r.result)); };
    r.readAsDataURL(file);
  };
  const onLogo = (f?: File) => f && readFile(f, LOGO_MAX, (data) => setStyle({ logo: data }));
  const onFont = (f?: File) => f && readFile(f, FONT_MAX, (data) => {
    const name = f.name.replace(/\.(woff2?|ttf|otf)$/i, '').replace(/[-_]+/g, ' ');
    setStyle({ customFont: { name, data }, font: 'custom' });
  });
  const onImport = (f?: File) => {
    if (!f) return;
    f.text().then((txt) => {
      try { replaceStyle(parseStyle(JSON.parse(txt), isBundledFont)); setNotice(t('style.imported')); }
      catch { setNotice(t('style.importFailed')); }
    });
  };
  const onExport = () => {
    const blob = new Blob([JSON.stringify(style, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(style.companyName || 'company').replace(/[^\w-]+/g, '-').toLowerCase()}-style.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const clashes = colorClashes(style.disciplineColors);
  const discColorsChanged = DISCIPLINES.some((d) => style.disciplineColors[d] !== DEFAULT_DISCIPLINE_COLORS[d]);

  return (
    <>
      <header className="sheet-head">
        <div>
          <h2>{t('style.title')}</h2>
          <p>{t('style.intro')}</p>
        </div>
        <button className="icon-btn" onClick={onClose} title={t('style.close')}><X size={18} /></button>
      </header>

      <div className="sheet-body">
        <Section title="style.identity">
          <Field label="style.companyName">
            <input className="text-input" value={style.companyName} placeholder={t('style.companyNamePh')} maxLength={60}
              onChange={(e) => setStyle({ companyName: e.target.value })} />
          </Field>
          <Field label="style.logo" hint="style.logoHint">
            <div className="logo-row">
              <div className="logo-preview">{style.logo ? <img src={style.logo} alt="" /> : <span>{t('style.noLogo')}</span>}</div>
              <button className="ghost-btn" onClick={() => logoInput.current?.click()}><ImageUp size={15} /> {t('style.upload')}</button>
              {style.logo && <button className="link-btn" onClick={() => setStyle({ logo: null })}>{t('style.remove')}</button>}
              <input ref={logoInput} type="file" hidden accept=".svg,.png,.jpg,.jpeg,.webp,image/svg+xml,image/png,image/jpeg,image/webp"
                onChange={(e) => { onLogo(e.target.files?.[0]); e.target.value = ''; }} />
            </div>
          </Field>
        </Section>

        <Section title="style.colours">
          <Field label="style.brandColour" hint="style.brandHint">
            <ColorInput value={style.brandColor} onChange={(c) => setStyle({ brandColor: c })} />
            <div className="presets">
              {BRAND_PRESETS.map((c) => (
                <button key={c} className={`preset ${style.brandColor === c ? 'on' : ''}`} style={{ background: c }} title={c}
                  onClick={() => setStyle({ brandColor: c })} />
              ))}
            </div>
          </Field>
          <Field label="style.topBar">
            <Segmented value={style.topBar} onChange={(v) => setStyle({ topBar: v })}
              options={[['solid', 'style.topBarSolid'], ['light', 'style.topBarLight']]} />
          </Field>
          <Field label="style.tone">
            <Segmented value={style.tone} onChange={(v) => setStyle({ tone: v })}
              options={[['cool', 'style.toneCool'], ['neutral', 'style.toneNeutral'], ['warm', 'style.toneWarm']]} />
          </Field>
          <Field label="style.grid">
            <Segmented value={style.drawingGrid ? 'on' : 'off'} onChange={(v) => setStyle({ drawingGrid: v === 'on' })}
              options={[['on', 'style.on'], ['off', 'style.off']]} />
          </Field>
        </Section>

        <Section title="style.typography">
          <div className="font-list" role="radiogroup">
            {FONT_OPTIONS.map((f) => (
              <button key={f.id} role="radio" aria-checked={style.font === f.id} className={`font-opt ${style.font === f.id ? 'on' : ''}`}
                onClick={() => setStyle({ font: f.id })} style={{ fontFamily: fontStack(f.id) }}>
                <span className="font-sample">Aa</span>{f.label}
              </button>
            ))}
            {style.customFont && (
              <button role="radio" aria-checked={style.font === 'custom'} className={`font-opt ${style.font === 'custom' ? 'on' : ''}`}
                onClick={() => setStyle({ font: 'custom' })} style={{ fontFamily: `'${style.customFont.name}'` }}>
                <span className="font-sample">Aa</span>{style.customFont.name}
              </button>
            )}
          </div>
          <div className="font-upload">
            <button className="ghost-btn" onClick={() => fontInput.current?.click()}><Type size={15} /> {t('style.uploadFont')}</button>
            {style.customFont && (
              <button className="link-btn" onClick={() => setStyle({ customFont: null, font: style.font === 'custom' ? DEFAULT_STYLE.font : style.font })}>
                {t('style.remove')}
              </button>
            )}
            <input ref={fontInput} type="file" hidden accept=".woff2,.woff,.ttf,.otf"
              onChange={(e) => { onFont(e.target.files?.[0]); e.target.value = ''; }} />
          </div>
          <p className="field-hint">{t('style.fontLicence')}</p>
          <Field label="style.numbers">
            <Segmented value={style.numbers} onChange={(v) => setStyle({ numbers: v })}
              options={[['mono', 'style.numbersMono'], ['text', 'style.numbersText']]} />
          </Field>
        </Section>

        <Section title="style.shape">
          <Field label="style.corners">
            <Segmented value={style.corners} onChange={(v) => setStyle({ corners: v })}
              options={[['square', 'style.cornersSquare'], ['soft', 'style.cornersSoft'], ['round', 'style.cornersRound']]} />
          </Field>
        </Section>

        <Section title="style.disciplines" action={discColorsChanged
          ? <button className="link-btn" onClick={() => setStyle({ disciplineColors: { ...DEFAULT_DISCIPLINE_COLORS } })}><RotateCcw size={12} /> {t('style.reset')}</button>
          : null}>
          <p className="field-hint">{t('style.disciplinesHint')}</p>
          {DISCIPLINES.map((d) => <DisciplineColorRow key={d} d={d} clash={clashes[d]} />)}
        </Section>
      </div>

      <footer className="sheet-foot">
        {(notice || saveError) && <div className="sheet-notice">{saveError ? t('style.saveError') : notice}</div>}
        <div className="sheet-actions">
          <button className="ghost-btn" onClick={onExport}><Download size={15} /> {t('style.export')}</button>
          <button className="ghost-btn" onClick={() => importInput.current?.click()}><Upload size={15} /> {t('style.import')}</button>
          <input ref={importInput} type="file" hidden accept=".json,application/json" onChange={(e) => { onImport(e.target.files?.[0]); e.target.value = ''; }} />
          <button className="link-btn push" onClick={() => { replaceStyle(DEFAULT_STYLE); setNotice(null); }}><RotateCcw size={12} /> {t('style.resetAll')}</button>
        </div>
      </footer>
    </>
  );
}

function DisciplineColorRow({ d, clash }: { d: DisciplineId; clash: DisciplineId | 'warning' | undefined }) {
  const { style, setStyle } = useThemeApi();
  const t = useT();
  const Icon = DISCIPLINE_ICON[d];
  const c = style.disciplineColors[d];
  return (
    <div className="disc-row">
      <span className="disc-name"><Icon size={16} color={c} strokeWidth={2} />{t.text(DISCIPLINE_NAMES[d])}</span>
      <ColorInput value={c} onChange={(v) => setStyle({ disciplineColors: { ...style.disciplineColors, [d]: v } })} />
      {clash && (
        <span className="disc-clash">
          <TriangleAlert size={13} strokeWidth={2.2} />
          {t('style.clash', { other: clash === 'warning' ? t('style.warningColour') : t.text(DISCIPLINE_NAMES[clash]) })}
        </span>
      )}
    </div>
  );
}

function ColorInput({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => { const h = normalizeHex(draft); if (h) onChange(h); else setDraft(value); };
  return (
    <span className="color-input">
      <input type="color" value={value.toLowerCase()} onChange={(e) => onChange(normalizeHex(e.target.value) ?? value)} />
      <input className="hex" value={draft} spellCheck={false} maxLength={7} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') commit(); }} />
    </span>
  );
}

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: [T, StringKey][]; onChange: (v: T) => void }) {
  const t = useT();
  return (
    <div className="segmented small">
      {options.map(([v, label]) => <button key={v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{t(label)}</button>)}
    </div>
  );
}

function Section({ title, action, children }: { title: StringKey; action?: ReactNode; children: ReactNode }) {
  const t = useT();
  return (
    <section className="sheet-section">
      <div className="sheet-section-title"><span>{t(title)}</span>{action}</div>
      {children}
    </section>
  );
}

function Field({ label, hint, children }: { label: StringKey; hint?: StringKey; children: ReactNode }) {
  const t = useT();
  return (
    <div className="field">
      <label className="field-label">{t(label)}</label>
      <div className="field-control">{children}</div>
      {hint && <p className="field-hint">{t(hint)}</p>}
    </div>
  );
}

