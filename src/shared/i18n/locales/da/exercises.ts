import type { SimpleLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: SimpleLocaleShape<typeof en> = {
  subtitle: 'Øv en hvilken som helst øvelse frit i dit eget tempo.',
  best: 'bedst {{score}}',
  speedA11y: 'Tempo {{bpm}} slag i minuttet',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Tempo, bpm',
  keysA11y: 'Tonearter {{direction}}',
  lowToHigh: 'Lav til høj',
  highToLow: 'Høj til lav',
  wholeSong: 'Hele sangen',
  wholeSongA11y: 'Syng hele sangen',
  premium: {
    subtitle: 'Få ubegrænset adgang til øvelser',
    unlock: 'Lås op',
  },
  menu: {
    label: 'Flere valg',
    addToToday: 'Tilføj til dagens træning',
    about: 'Om øvelsen',
    added: 'Tilføjet til dagens træning',
    addedBody: 'Kun for i dag — din plan er uændret.',
    alreadyAdded: 'Allerede i dagens træning',
  },
};
