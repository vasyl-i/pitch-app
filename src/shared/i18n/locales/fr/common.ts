import type { ManyLocaleShape } from '../../types';
import type { common as en, nav as enNav } from '../en/common';

export const common: ManyLocaleShape<typeof en> = {
  back: 'Retour',
  close: 'Fermer',
  cancel: 'Annuler',
  continue: 'Continuer',
  start: 'Commencer',
  skip: 'Passer',
  save: 'Enregistrer',
  tryAgain: 'Réessayer',
  notNow: 'Pas maintenant',
  openSettings: 'Ouvrir les réglages',
  delete: 'Supprimer',
  and: ' et ',
  next: 'Suivant',
  done: 'Terminé',
  goBack: 'Revenir',
  error: 'Erreur',
  tryAgainLater: 'Réessaie plus tard',
  somethingWentWrong: 'Un problème est survenu',
  dontShowAgain: 'Ne plus afficher',
  reminderHour: 'Heure du rappel',
  reminderMinute: 'Minute du rappel',
  minutesShort_one: '{{count}} min',
  minutesShort_many: '{{count}} min',
  minutesShort_other: '{{count}} min',
  /** an average duration, e.g. a plan step's length */
  approxSeconds_one: '~{{count}} s',
  approxSeconds_many: '~{{count}} s',
  approxSeconds_other: '~{{count}} s',
  approxMinutes_one: '~{{count}} min',
  approxMinutes_many: '~{{count}} min',
  approxMinutes_other: '~{{count}} min',
  daysShort_one: '{{count}} j',
  daysShort_many: '{{count}} j',
  daysShort_other: '{{count}} j',
  offline: 'Hors ligne',
  offlineToastTitle: 'Tu es hors ligne',
  offlineToastMessage: 'Ta progression est sauvegardée sur cet appareil et se synchronisera au retour de la connexion.',
};

export const nav: ManyLocaleShape<typeof enNav> = {
  home: 'Accueil',
  exercises: 'Exercices',
  progress: 'Progrès',
  account: 'Compte',
};
