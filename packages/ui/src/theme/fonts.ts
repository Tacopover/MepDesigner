/**
 * Bundled fonts (offline, also in the desktop build). Company fonts that are not here can be
 * uploaded as a file in the Company style dialog.
 */
import '@fontsource-variable/ibm-plex-sans';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@fontsource-variable/inter';
import '@fontsource-variable/archivo';
import '@fontsource-variable/source-sans-3';
import '@fontsource-variable/roboto';
import '@fontsource-variable/open-sans';
import '@fontsource-variable/work-sans';

export interface FontOption {
  id: string;
  label: string;
  family: string;
}

/** Order = order in the picker. The first is the default (direction A "Drafting table"). */
export const FONT_OPTIONS: FontOption[] = [
  { id: 'plex', label: 'IBM Plex Sans', family: "'IBM Plex Sans Variable', 'IBM Plex Sans'" },
  { id: 'archivo', label: 'Archivo', family: "'Archivo Variable', Archivo" },
  { id: 'source-sans', label: 'Source Sans 3', family: "'Source Sans 3 Variable', 'Source Sans 3'" },
  { id: 'work-sans', label: 'Work Sans', family: "'Work Sans Variable', 'Work Sans'" },
  { id: 'open-sans', label: 'Open Sans', family: "'Open Sans Variable', 'Open Sans'" },
  { id: 'roboto', label: 'Roboto', family: "'Roboto Variable', Roboto" },
  { id: 'inter', label: 'Inter', family: "'Inter Variable', Inter" },
];

const FALLBACK = "system-ui, -apple-system, 'Segoe UI', sans-serif";

export function fontStack(id: string): string {
  if (id === 'plex-mono') return "'IBM Plex Mono', ui-monospace, monospace";
  const f = FONT_OPTIONS.find((o) => o.id === id) ?? FONT_OPTIONS[0]!;
  return `${f.family}, ${FALLBACK}`;
}

export const isBundledFont = (id: string) => FONT_OPTIONS.some((o) => o.id === id);
