import type { SimpleLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: SimpleLocaleShape<typeof en> = {
  subtitle: 'Øv på hvilken som helst øvelse, i ditt eget tempo.',
  best: 'beste {{score}}',
  speedA11y: 'Tempo {{bpm}} slag i minuttet',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Tempo, bpm',
  keysA11y: 'Tonearter {{direction}}',
  lowToHigh: 'Lav til høy',
  highToLow: 'Høy til lav',
  wholeSong: 'Hele sangen',
  wholeSongA11y: 'Syng hele sangen',
  premium: {
    subtitle: 'Få ubegrenset tilgang til øvelser',
    unlock: 'Lås opp',
  },
  menu: {
    label: 'Flere valg',
    addToToday: 'Legg til i dagens øving',
    about: 'Om øvelsen',
    added: 'Lagt til i dagens øving',
    addedBody: 'Bare for i dag — planen din er den samme.',
    alreadyAdded: 'Allerede i dagens øving',
  },
};
