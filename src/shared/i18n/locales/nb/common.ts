import type { SimpleLocaleShape } from '../../types';
import type { common as en, nav as enNav } from '../en/common';

export const common: SimpleLocaleShape<typeof en> = {
  back: 'Tilbake',
  close: 'Lukk',
  cancel: 'Avbryt',
  continue: 'Fortsett',
  start: 'Start',
  skip: 'Hopp over',
  save: 'Lagre',
  tryAgain: 'Prøv igjen',
  notNow: 'Ikke nå',
  openSettings: 'Åpne Innstillinger',
  delete: 'Slett',
  and: ' og ',
  next: 'Neste',
  done: 'Ferdig',
  goBack: 'Gå tilbake',
  error: 'Feil',
  tryAgainLater: 'Prøv igjen senere',
  somethingWentWrong: 'Noe gikk galt',
  dontShowAgain: 'Ikke vis igjen',
  reminderHour: 'Time for påminnelse',
  reminderMinute: 'Minutt for påminnelse',
  minutesShort_one: '{{count}} min',
  minutesShort_other: '{{count}} min',
  approxSeconds_one: '~{{count}} sek',
  approxSeconds_other: '~{{count}} sek',
  approxMinutes_one: '~{{count}} min',
  approxMinutes_other: '~{{count}} min',
  daysShort_one: '{{count}} d',
  daysShort_other: '{{count}} d',
  offline: 'Frakoblet',
  offlineToastTitle: 'Du er frakoblet',
  offlineToastMessage: 'Fremgangen din er lagret på denne enheten og synkroniseres når du er på nett igjen.',
};

export const nav: SimpleLocaleShape<typeof enNav> = {
  home: 'Hjem',
  exercises: 'Øvelser',
  progress: 'Fremgang',
  account: 'Konto',
};
