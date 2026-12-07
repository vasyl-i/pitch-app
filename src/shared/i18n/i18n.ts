import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { en } from './locales/en';
import { es, esContent } from './locales/es';
import { fr, frContent } from './locales/fr';
import { de, deContent } from './locales/de';
import { it, itContent } from './locales/it';
import { pt, ptContent } from './locales/pt';
import { ptBR, ptBRContent } from './locales/ptBR';
import { nl, nlContent } from './locales/nl';
import { pl, plContent } from './locales/pl';
import { cs, csContent } from './locales/cs';
import { ro, roContent } from './locales/ro';
import { sv, svContent } from './locales/sv';
import { da, daContent } from './locales/da';
import { nb, nbContent } from './locales/nb';
import { tr, trContent } from './locales/tr';
import { id, idContent } from './locales/id';
import { uk, ukContent } from './locales/uk';
import { installPluralRules } from './pluralRules';

export const SUPPORTED_LANGUAGES = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ptBR', 'nl', 'pl', 'cs', 'ro', 'sv', 'da', 'nb', 'tr', 'id', 'uk'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/** Each language named in itself, so it's recognisable whatever the app is showing. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  it: 'Italiano',
  pt: 'Português (Portugal)',
  ptBR: 'Português (Brasil)',
  nl: 'Nederlands',
  pl: 'Polski',
  cs: 'Čeština',
  ro: 'Română',
  sv: 'Svenska',
  da: 'Dansk',
  nb: 'Norsk',
  tr: 'Türkçe',
  id: 'Bahasa Indonesia',
  uk: 'Українська',
};

/** Emoji flags — native on iOS and Android, no assets to ship. English swaps by region, 🇺🇸 (see `languageFlag`). */
export const LANGUAGE_FLAGS: Record<Language, string> = {
  en: '🇬🇧',
  es: '🇪🇸',
  fr: '🇫🇷',
  de: '🇩🇪',
  it: '🇮🇹',
  pt: '🇵🇹',
  ptBR: '🇧🇷',
  nl: '🇳🇱',
  pl: '🇵🇱',
  cs: '🇨🇿',
  ro: '🇷🇴',
  sv: '🇸🇪',
  da: '🇩🇰',
  nb: '🇳🇴',
  tr: '🇹🇷',
  id: '🇮🇩',
  uk: '🇺🇦',
};

/**
 * The i18next / CLDR code behind each app language. `pt` is European
 * Portuguese: plain `pt` would pick Brazilian plural rules ("0 minuto").
 * `ptBR` is Brazilian Portuguese; `nb` is Norwegian Bokmål.
 */
const I18NEXT_CODES: Record<Language, string> = {
  en: 'en',
  es: 'es',
  fr: 'fr',
  de: 'de',
  it: 'it',
  pt: 'pt-PT',
  ptBR: 'pt-BR',
  nl: 'nl',
  pl: 'pl',
  cs: 'cs',
  ro: 'ro',
  sv: 'sv',
  da: 'da',
  nb: 'nb',
  tr: 'tr',
  id: 'id',
  uk: 'uk',
};

export const resources = {
  en: { translation: en },
  es: { translation: es, content: esContent },
  fr: { translation: fr, content: frContent },
  de: { translation: de, content: deContent },
  it: { translation: it, content: itContent },
  'pt-PT': { translation: pt, content: ptContent },
  'pt-BR': { translation: ptBR, content: ptBRContent },
  nl: { translation: nl, content: nlContent },
  pl: { translation: pl, content: plContent },
  cs: { translation: cs, content: csContent },
  ro: { translation: ro, content: roContent },
  sv: { translation: sv, content: svContent },
  da: { translation: da, content: daContent },
  nb: { translation: nb, content: nbContent },
  tr: { translation: tr, content: trContent },
  id: { translation: id, content: idContent },
  uk: { translation: uk, content: ukContent },
} as const;

// Hermes may lack Intl.PluralRules; without it every Ukrainian count but 1 reads as `_other`
installPluralRules();

/**
 * Initialised synchronously with English so pure `lib/` code (and node tests)
 * can call `t()` at any time. The device language is applied on app start by
 * `applyPreferredLanguage()` in `./device` (manual pick, else the phone).
 */
i18next.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  supportedLngs: Object.values(I18NEXT_CODES),
  defaultNS: 'translation',
  ns: ['translation', 'content'],
  initAsync: false,
  returnNull: false,
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

// `{{skill, lowercase}}` — for English mid-sentence use of title-case labels
i18next.services.formatter?.add('lowercase', (value) => String(value).toLowerCase());

export const i18n = i18next;
export const t = i18next.t.bind(i18next);

export function currentLanguage(): Language {
  return SUPPORTED_LANGUAGES.find((l) => I18NEXT_CODES[l] === i18next.resolvedLanguage) ?? 'en';
}

export function changeLanguage(language: Language): Promise<unknown> {
  return i18next.changeLanguage(I18NEXT_CODES[language]);
}

export function isLanguage(value: unknown): value is Language {
  return SUPPORTED_LANGUAGES.includes(value as Language);
}

/**
 * The app language for the phone's preferred language: the same language when
 * supported (Portuguese in Brazil → `ptBR`, Norwegian `no` / `nn` → `nb`),
 * English otherwise. `ptBR` is a language key, not a phone language code, so
 * it never resolves from `languageCode`.
 */
export function resolveLanguage(languageCode: string | null | undefined, regionCode?: string | null): Language {
  const code = languageCode?.toLowerCase();
  if (code === 'pt') return regionCode?.toUpperCase() === 'BR' ? 'ptBR' : 'pt';
  if (code === 'no' || code === 'nn' || code === 'nb') return 'nb';
  return code !== 'ptbr' && isLanguage(code) ? code : 'en';
}
