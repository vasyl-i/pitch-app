import type { SimpleLocaleShape } from '../../types';
import type { common as en, nav as enNav } from '../en/common';

export const common: SimpleLocaleShape<typeof en> = {
  back: 'Tilbage',
  close: 'Luk',
  cancel: 'Annuller',
  continue: 'Fortsæt',
  start: 'Start',
  skip: 'Spring over',
  save: 'Gem',
  tryAgain: 'Prøv igen',
  notNow: 'Ikke nu',
  openSettings: 'Åbn Indstillinger',
  delete: 'Slet',
  and: ' og ',
  next: 'Næste',
  done: 'Færdig',
  goBack: 'Gå tilbage',
  error: 'Fejl',
  tryAgainLater: 'Prøv igen senere',
  somethingWentWrong: 'Noget gik galt',
  dontShowAgain: 'Vis ikke igen',
  reminderHour: 'Time for påmindelse',
  reminderMinute: 'Minut for påmindelse',
  minutesShort_one: '{{count}} min',
  minutesShort_other: '{{count}} min',
  approxSeconds_one: '~{{count}} sek',
  approxSeconds_other: '~{{count}} sek',
  approxMinutes_one: '~{{count}} min',
  approxMinutes_other: '~{{count}} min',
  daysShort_one: '{{count}} d',
  daysShort_other: '{{count}} d',
  offline: 'Offline',
  offlineToastTitle: 'Du er offline',
  offlineToastMessage: 'Dine fremskridt er gemt på denne enhed og synkroniseres, når du er online igen.',
};

export const nav: SimpleLocaleShape<typeof enNav> = {
  home: 'Hjem',
  exercises: 'Øvelser',
  progress: 'Fremskridt',
  account: 'Konto',
};
