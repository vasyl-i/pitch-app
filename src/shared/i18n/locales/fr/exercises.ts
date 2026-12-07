import type { ManyLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: ManyLocaleShape<typeof en> = {
  subtitle: 'Travaille n’importe quel exercice librement, à ton rythme.',
  best: 'record {{score}}',
  speedA11y: 'Vitesse : {{bpm}} battements par minute',
  bpm: '{{bpm}} bpm',
  /** caption over the bare-number speed chips on the practice screen */
  speedCaption: 'Vitesse, bpm',
  keysA11y: 'Tonalités {{direction}}',
  lowToHigh: 'Du grave à l’aigu',
  highToLow: 'De l’aigu au grave',
  /** library row button: sing the song from start to end, not just its verse */
  wholeSong: 'Chanson entière',
  wholeSongA11y: 'Chanter la chanson entière',
  premium: {
    subtitle: 'Accède à tous les exercices',
    unlock: 'Débloquer',
  },
  /** a row's ⋮ menu */
  menu: {
    label: 'Plus d’options',
    addToToday: 'Ajouter à la séance du jour',
    about: 'À propos de l’exercice',
    added: 'Ajouté à la séance du jour',
    addedBody: 'Pour aujourd’hui seulement — ton plan ne change pas.',
    alreadyAdded: 'Déjà dans la séance du jour',
  },
};
