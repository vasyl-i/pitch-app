import { currentLanguage, t, type Language } from './i18n';

/** BCP-47 tag for `Intl` APIs matching the active app language. */
const INTL_LOCALES = {
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  it: 'it-IT',
  pt: 'pt-PT',
  ptBR: 'pt-BR',
  nl: 'nl-NL',
  pl: 'pl-PL',
  cs: 'cs-CZ',
  ro: 'ro-RO',
  sv: 'sv-SE',
  da: 'da-DK',
  nb: 'nb-NO',
  tr: 'tr-TR',
  id: 'id-ID',
  uk: 'uk-UA',
} as const satisfies Record<Language, string>;

export function intlLocale(): string {
  return INTL_LOCALES[currentLanguage()];
}

/**
 * An average duration, friendly rather than exact: "~40 sec" under a
 * minute (to the nearest 10 s), whole minutes from there ("~2 min").
 */
export function formatApproxDuration(seconds: number): string {
  if (seconds < 55) return t('common.approxSeconds', { count: Math.max(10, Math.round(seconds / 10) * 10) });
  return t('common.approxMinutes', { count: Math.max(1, Math.round(seconds / 60)) });
}

/** "7 PM" in English, "19" in every other language (24-hour clock). */
export function formatHour(hour: number): string {
  const d = new Date(2000, 0, 1, hour, 0, 0, 0);
  return new Intl.DateTimeFormat(intlLocale(), { hour: 'numeric' }).format(d);
}

/** "7:30 PM" / "19:30". */
export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat(intlLocale(), { hour: 'numeric', minute: '2-digit' }).format(date);
}

export function formatDate(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(intlLocale(), options).format(date);
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(intlLocale(), options).format(value);
}

const MODE_KEYS = {
  major: 'music.keyMajor',
  minor: 'music.keyMinor',
  dorian: 'music.keyDorian',
  lydian: 'music.keyLydian',
  mixolydian: 'music.keyMixolydian',
  phrygian: 'music.keyPhrygian',
  locrian: 'music.keyLocrian',
  chromatic: 'music.keyChromatic',
} as const;

/** Localise a stored English key name such as "C major" / "D dorian"; anything else passes through. */
export function formatKeyName(keyName: string): string {
  const match = /^(.+) (\w+)$/.exec(keyName);
  const modeKey = match ? MODE_KEYS[match[2].toLowerCase() as keyof typeof MODE_KEYS] : undefined;
  if (!match || !modeKey) return keyName;
  return t(modeKey, { tonic: match[1] });
}

/** Ukrainian solfège (До Ре Мі…) and sung vowels; real song lyrics are left as written. */
const UK_SYLLABLES: Record<string, string> = {
  Do: 'До',
  Re: 'Ре',
  Mi: 'Мі',
  Fa: 'Фа',
  Fi: 'Фі',
  Sol: 'Соль',
  La: 'Ля',
  Ti: 'Сі',
  Si: 'Сі',
  Ah: 'А',
  Ooh: 'У',
  Hey: 'Гей',
  Nay: 'Ней',
  Brr: 'Брр',
  Mm: 'Мм',
  Ng: 'Нг',
  Ee: 'І',
  Eh: 'Е',
  Oh: 'О',
};

/** Portuguese solfège (Dó Ré Mi…) and sung vowels, shared by European and Brazilian. */
const PT_SYLLABLES: Record<string, string> = {
  Do: 'Dó',
  Re: 'Ré',
  Fa: 'Fá',
  La: 'Lá',
  Ti: 'Si',
  Ah: 'Á',
  Ooh: 'U',
  Ee: 'I',
  Eh: 'É',
  Oh: 'Ó',
};

/** Spanish solfège (Do Re Mi Fa Sol La Si) and sung vowels. */
const ES_SYLLABLES: Record<string, string> = {
  Ti: 'Si',
  Ah: 'A',
  Ooh: 'U',
  Ee: 'I',
  Eh: 'E',
  Oh: 'O',
};

/** Italian solfège (Do Re Mi Fa Sol La Si) and sung vowels. */
const IT_SYLLABLES: Record<string, string> = ES_SYLLABLES;

/** French solfège (Do Ré Mi Fa Sol La Si) and sung vowels. */
const FR_SYLLABLES: Record<string, string> = {
  Re: 'Ré',
  Ti: 'Si',
  Ooh: 'Ou',
  Ee: 'I',
  Eh: 'É',
};

/** Languages without a solfège table keep English letters / syllables. */
const SYLLABLES: Record<Language, Record<string, string>> = {
  en: {},
  es: ES_SYLLABLES,
  fr: FR_SYLLABLES,
  de: {},
  it: IT_SYLLABLES,
  pt: PT_SYLLABLES,
  ptBR: PT_SYLLABLES,
  nl: {},
  pl: {},
  cs: {},
  ro: {},
  sv: {},
  da: {},
  nb: {},
  tr: {},
  id: {},
  uk: UK_SYLLABLES,
};

export function formatLyric(lyric: string): string {
  const table = SYLLABLES[currentLanguage()];
  return table[lyric] ?? lyric;
}
