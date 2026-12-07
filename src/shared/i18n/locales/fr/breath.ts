import type { ManyLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: ManyLocaleShape<typeof en> = {
  section: 'Contrôle du souffle',
  sectionTagline: 'Construis le souffle régulier qui porte chaque note.',
  title: 'Long « sss »',
  subtitle: 'Un souffle, le plus longtemps possible',
  rowDescription: 'Siffle sur un souffle le plus longtemps possible',
  best: 'Record {{seconds}} s',
  intro: {
    heading: 'Un souffle, un long « sss »',
    body: 'Inspire profondément, puis expire en un « sssss » régulier et doux le plus longtemps possible. Le chrono démarre avec ton sifflement et s’arrête à sa fin.',
    goal: 'Environ 30 secondes, c’est un bon résultat.',
    start: 'Commencer',
  },
  calibrating: 'Reste silencieux un instant…',
  waiting: 'Inspire, puis lance ton « sss »',
  hissing: 'Reste régulier',
  cantHear: 'On ne t’entend pas encore. Rapproche un peu le téléphone.',
  tooNoisy: 'Il y a trop de bruit pour entendre ton sifflement. Trouve un endroit plus calme et réessaie.',
  interrupted: 'Pause un instant — reprise…',
  couldNotStart: 'Impossible de lancer l’écoute',
  seconds: '{{value}} s',
  result: {
    heading: 'Ton temps',
    newBest: 'Nouveau record !',
    bestSoFar: 'Ton record : {{seconds}} s',
    recent: 'Derniers essais',
    tryAgain: 'Réessayer',
    done: 'Terminé',
  },
};
