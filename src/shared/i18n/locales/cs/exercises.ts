import type { LocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: LocaleShape<typeof en> = {
  subtitle: 'Cvič libovolné cvičení svým tempem.',
  best: 'nejlepší {{score}}',
  speedA11y: 'Tempo {{bpm}} úderů za minutu',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Tempo, bpm',
  keysA11y: 'Tóniny: {{direction}}',
  lowToHigh: 'Od nízkých k vysokým',
  highToLow: 'Od vysokých k nízkým',
  wholeSong: 'Celá píseň',
  wholeSongA11y: 'Zazpívat celou píseň',
  premium: {
    subtitle: 'Odemkni neomezený přístup ke cvičením',
    unlock: 'Odemknout',
  },
  menu: {
    label: 'Další možnosti',
    addToToday: 'Přidat do dnešního cvičení',
    about: 'O cvičení',
    added: 'Přidáno do dnešního cvičení',
    addedBody: 'Jen pro dnešek — plán zůstává stejný.',
    alreadyAdded: 'Už je v dnešním cvičení',
  },
};
