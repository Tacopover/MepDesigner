import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_STYLE, cssFamily, parseStyle, resolveTheme, type CompanyStyle, type Theme } from './style';
import { fontStack, isBundledFont } from './fonts';

/**
 * Company style lives in localStorage for now (one style per browser / desktop install).
 * Later it moves to organisation settings; export/import as a file covers sharing until then.
 */
const STORAGE_KEY = 'mcd.companyStyle.v1';

interface ThemeApi {
  style: CompanyStyle;
  theme: Theme;
  setStyle: (patch: Partial<CompanyStyle>) => void;
  replaceStyle: (style: CompanyStyle) => void;
  /** Set when the style could not be saved (e.g. a very large logo or font). It still applies this session. */
  saveError: boolean;
}

const ThemeContext = createContext<ThemeApi | null>(null);

function load(): CompanyStyle {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? parseStyle(JSON.parse(raw), isBundledFont) : DEFAULT_STYLE;
  } catch {
    return DEFAULT_STYLE;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [style, set] = useState<CompanyStyle>(load);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    try {
      if (JSON.stringify(style) === JSON.stringify(DEFAULT_STYLE)) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, JSON.stringify(style));
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [style]);

  // Register an uploaded company font under its own family name.
  const customName = style.customFont?.name;
  const customData = style.customFont?.data;
  useEffect(() => {
    if (!customName || !customData) return;
    const face = new FontFace(cssFamily(customName), `url(${customData})`);
    let added = false;
    face.load().then(() => { document.fonts.add(face); added = true; }).catch(() => undefined);
    return () => { if (added) document.fonts.delete(face); };
  }, [customName, customData]);

  const theme = useMemo(() => resolveTheme(style, fontStack), [style]);
  const setStyle = useCallback((patch: Partial<CompanyStyle>) => set((s) => ({ ...s, ...patch })), []);
  const replaceStyle = useCallback((s: CompanyStyle) => set(s), []);
  const api = useMemo(() => ({ style, theme, setStyle, replaceStyle, saveError }), [style, theme, setStyle, replaceStyle, saveError]);
  return <ThemeContext.Provider value={api}>{children}</ThemeContext.Provider>;
}

export function useThemeApi(): ThemeApi {
  const t = useContext(ThemeContext);
  if (!t) throw new Error('ThemeProvider missing');
  return t;
}

/** Resolved colours, radii and fonts, for code that draws SVG. */
export function useTheme(): Theme {
  return useThemeApi().theme;
}
