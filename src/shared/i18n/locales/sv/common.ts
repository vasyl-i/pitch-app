import type { SimpleLocaleShape } from '../../types';
import type { common as en, nav as enNav } from '../en/common';

export const common: SimpleLocaleShape<typeof en> = {
  back: 'Tillbaka',
  close: 'Stäng',
  cancel: 'Avbryt',
  continue: 'Fortsätt',
  start: 'Starta',
  skip: 'Hoppa över',
  save: 'Spara',
  tryAgain: 'Försök igen',
  notNow: 'Inte nu',
  openSettings: 'Öppna Inställningar',
  delete: 'Ta bort',
  and: ' och ',
  next: 'Nästa',
  done: 'Klar',
  goBack: 'Gå tillbaka',
  error: 'Fel',
  tryAgainLater: 'Försök igen senare',
  somethingWentWrong: 'Något gick fel',
  dontShowAgain: 'Visa inte igen',
  reminderHour: 'Påminnelsetimme',
  reminderMinute: 'Påminnelseminut',
  minutesShort_one: '{{count}} min',
  minutesShort_other: '{{count}} min',
  approxSeconds_one: '~{{count}} sek',
  approxSeconds_other: '~{{count}} sek',
  approxMinutes_one: '~{{count}} min',
  approxMinutes_other: '~{{count}} min',
  daysShort_one: '{{count}} d',
  daysShort_other: '{{count}} d',
  offline: 'Offline',
  offlineToastTitle: 'Du är offline',
  offlineToastMessage: 'Dina framsteg sparas på enheten och synkas när du är online igen.',
};

export const nav: SimpleLocaleShape<typeof enNav> = {
  home: 'Hem',
  exercises: 'Övningar',
  progress: 'Framsteg',
  account: 'Konto',
};
