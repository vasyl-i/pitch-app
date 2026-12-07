import type { SimpleLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: SimpleLocaleShape<typeof en> = {
  subtitle: 'Öva fritt på vilken övning du vill, i din egen takt.',
  best: 'bäst {{score}}',
  speedA11y: 'Tempo {{bpm}} slag per minut',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Tempo, bpm',
  keysA11y: 'Tonarter {{direction}}',
  lowToHigh: 'Låg till hög',
  highToLow: 'Hög till låg',
  wholeSong: 'Hela låten',
  wholeSongA11y: 'Sjung hela låten',
  premium: {
    subtitle: 'Få obegränsad tillgång till övningar',
    unlock: 'Lås upp',
  },
  menu: {
    label: 'Fler val',
    addToToday: 'Lägg till i dagens övning',
    about: 'Om övningen',
    added: 'Tillagd i dagens övning',
    addedBody: 'Bara för idag — din plan förblir densamma.',
    alreadyAdded: 'Finns redan i dagens övning',
  },
};
