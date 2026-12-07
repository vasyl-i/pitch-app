import type { FewLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: FewLocaleShape<typeof en> = {
  subtitle: 'Exersează orice exercițiu liber, în ritmul tău.',
  best: 'cel mai bun {{score}}',
  speedA11y: 'Viteza {{bpm}} bătăi pe minut',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Viteză, bpm',
  keysA11y: 'Tonalități {{direction}}',
  lowToHigh: 'De la grav la acut',
  highToLow: 'De la acut la grav',
  wholeSong: 'Toată piesa',
  wholeSongA11y: 'Cântă toată piesa',
  premium: {
    subtitle: 'Acces nelimitat la exerciții',
    unlock: 'Deblochează',
  },
  menu: {
    label: 'Mai multe opțiuni',
    addToToday: 'Adaugă la exersarea de azi',
    about: 'Despre exercițiu',
    added: 'Adăugat la exersarea de azi',
    addedBody: 'Doar pentru azi — planul tău rămâne la fel.',
    alreadyAdded: 'Deja în exersarea de azi',
  },
};
