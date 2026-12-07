import type { SimpleLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: SimpleLocaleShape<typeof en> = {
  subtitle: 'Oefen elke oefening vrij, in je eigen tempo.',
  best: 'beste {{score}}',
  speedA11y: 'Tempo {{bpm}} slagen per minuut',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Tempo, bpm',
  keysA11y: 'Toonaarden {{direction}}',
  lowToHigh: 'Laag naar hoog',
  highToLow: 'Hoog naar laag',
  wholeSong: 'Heel liedje',
  wholeSongA11y: 'Zing het hele liedje',
  premium: {
    subtitle: 'Krijg onbeperkt toegang tot oefeningen',
    unlock: 'Ontgrendel',
  },
  menu: {
    label: 'Meer opties',
    addToToday: 'Toevoegen aan vandaag',
    about: 'Over de oefening',
    added: 'Toegevoegd aan vandaag',
    addedBody: 'Alleen voor vandaag — je plan blijft gelijk.',
    alreadyAdded: 'Staat al in vandaag',
  },
};
