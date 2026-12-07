import type { SimpleLocaleShape } from '../../types';
import type { common as en, nav as enNav } from '../en/common';

export const common: SimpleLocaleShape<typeof en> = {
  back: 'Zurück',
  close: 'Schließen',
  cancel: 'Abbrechen',
  continue: 'Weiter',
  start: 'Start',
  skip: 'Überspringen',
  save: 'Speichern',
  tryAgain: 'Nochmal',
  notNow: 'Nicht jetzt',
  openSettings: 'Einstellungen öffnen',
  delete: 'Löschen',
  and: ' und ',
  next: 'Weiter',
  done: 'Fertig',
  goBack: 'Zurück',
  error: 'Fehler',
  tryAgainLater: 'Versuch es später noch mal',
  somethingWentWrong: 'Etwas ist schiefgelaufen',
  dontShowAgain: 'Nicht mehr zeigen',
  reminderHour: 'Erinnerung: Stunde',
  reminderMinute: 'Erinnerung: Minute',
  minutesShort_one: '{{count}} Min.',
  minutesShort_other: '{{count}} Min.',
  approxSeconds_one: '~{{count}} Sek.',
  approxSeconds_other: '~{{count}} Sek.',
  approxMinutes_one: '~{{count}} Min.',
  approxMinutes_other: '~{{count}} Min.',
  daysShort_one: '{{count}} T.',
  daysShort_other: '{{count}} T.',
  offline: 'Offline',
  offlineToastTitle: 'Du bist offline',
  offlineToastMessage: 'Dein Fortschritt ist auf diesem Gerät gespeichert und wird synchronisiert, sobald du wieder online bist.',
};

export const nav: SimpleLocaleShape<typeof enNav> = {
  home: 'Start',
  exercises: 'Übungen',
  progress: 'Fortschritt',
  account: 'Konto',
};
