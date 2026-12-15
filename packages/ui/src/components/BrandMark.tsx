import { useThemeApi } from '../theme';
import { useT } from '../i18n';

/**
 * Top-left identity. Logo set: the logo alone (logos usually carry the name). Else the company name with a
 * monogram, or the product's own mark and name when no company style is set.
 */
export function BrandMark() {
  const { style, theme } = useThemeApi();
  const t = useT();
  const name = style.companyName.trim();
  return (
    <div className="brand" title={name ? t('app.name') : undefined}>
      {style.logo ? (
        <img className="brand-logo" src={style.logo} alt={name || t('app.name')} />
      ) : name ? (
        <span className="brand-monogram">{monogram(name)}</span>
      ) : (
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
          <rect x="1" y="1" width="24" height="24" rx={theme.radius.sm} fill={theme.tokens.barOnBg} />
          <path d="M8 19V10M13 19V7M18 19v-5" stroke={theme.tokens.barOnInk} strokeWidth="2.4" />
        </svg>
      )}
      {!style.logo && <span className="brand-name">{name || t('app.name')}</span>}
    </div>
  );
}

function monogram(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? words[0]![0]! + words[1]![0]! : name.slice(0, 2);
  return letters.toUpperCase();
}
