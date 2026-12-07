import type { SimpleLocaleShape } from '../../types';
import type { common as en, nav as enNav } from '../en/common';

export const common: SimpleLocaleShape<typeof en> = {
  back: 'Terug',
  close: 'Sluiten',
  cancel: 'Annuleren',
  continue: 'Doorgaan',
  start: 'Start',
  skip: 'Overslaan',
  save: 'Opslaan',
  tryAgain: 'Opnieuw proberen',
  notNow: 'Niet nu',
  openSettings: 'Instellingen openen',
  delete: 'Verwijderen',
  and: ' en ',
  next: 'Volgende',
  done: 'Klaar',
  goBack: 'Ga terug',
  error: 'Fout',
  tryAgainLater: 'Probeer het later opnieuw',
  somethingWentWrong: 'Er ging iets mis',
  dontShowAgain: 'Niet meer tonen',
  reminderHour: 'Uur van herinnering',
  reminderMinute: 'Minuut van herinnering',
  minutesShort_one: '{{count}} min',
  minutesShort_other: '{{count}} min',
  approxSeconds_one: '~{{count}} sec',
  approxSeconds_other: '~{{count}} sec',
  approxMinutes_one: '~{{count}} min',
  approxMinutes_other: '~{{count}} min',
  daysShort_one: '{{count}}d',
  daysShort_other: '{{count}}d',
  offline: 'Offline',
  offlineToastTitle: 'Je bent offline',
  offlineToastMessage: 'Je voortgang staat op dit toestel en wordt gesynchroniseerd zodra je weer online bent.',
};

export const nav: SimpleLocaleShape<typeof enNav> = {
  home: 'Home',
  exercises: 'Oefeningen',
  progress: 'Voortgang',
  account: 'Account',
};
