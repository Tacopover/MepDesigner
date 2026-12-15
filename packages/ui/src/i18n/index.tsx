import { createContext, useCallback, useContext, type ReactNode } from 'react';
import { tx, type Locale, type LocalizedText } from '@mcd/core';
import { en, type StringKey } from './en';
import { nl } from './nl';

const DICTS: Record<Locale, Partial<Record<StringKey, string>>> = { en, nl };

const LocaleContext = createContext<Locale>('en');

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** `t('key', { n: 3 })` for UI strings; `t.text(localized)` for content strings. */
export function useT() {
  const locale = useLocale();
  const t = useCallback(
    (key: StringKey, vars?: Record<string, string | number>) => {
      let s = DICTS[locale][key] ?? en[key];
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
      return s;
    },
    [locale],
  );
  return Object.assign(t, { text: (l: LocalizedText) => tx(l, locale) });
}

export type { StringKey };
