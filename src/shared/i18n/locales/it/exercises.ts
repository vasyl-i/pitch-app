import type { ManyLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: ManyLocaleShape<typeof en> = {
  subtitle: 'Esercitati liberamente, al tuo ritmo.',
  best: 'record {{score}}',
  speedA11y: 'Velocità {{bpm}} battiti al minuto',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Velocità, bpm',
  keysA11y: 'Tonalità {{direction}}',
  lowToHigh: 'Dal grave all’acuto',
  highToLow: 'Dall’acuto al grave',
  wholeSong: 'Brano intero',
  wholeSongA11y: 'Canta tutto il brano',
  premium: {
    subtitle: 'Accesso illimitato agli esercizi',
    unlock: 'Sblocca',
  },
  menu: {
    label: 'Altre opzioni',
    addToToday: 'Aggiungi alla pratica di oggi',
    about: 'Info sull’esercizio',
    added: 'Aggiunto alla pratica di oggi',
    addedBody: 'Solo per oggi: il tuo piano non cambia.',
    alreadyAdded: 'Già nella pratica di oggi',
  },
};
