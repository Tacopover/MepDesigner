/** Locales the UI can switch between. English is the source language. */
export type Locale = 'en' | 'nl';

/**
 * Text that is shown to the user and comes from content (decisions, rules, names).
 * `en` is required; other locales fall back to English until translated.
 */
export interface LocalizedText {
  en: string;
  nl?: string;
}

export function tx(text: LocalizedText, locale: Locale): string {
  return text[locale] ?? text.en;
}
