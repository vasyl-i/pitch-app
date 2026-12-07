import type { LocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: LocaleShape<typeof en> = {
  subtitle: 'Ćwicz dowolnie, we własnym tempie.',
  best: 'rekord {{score}}',
  speedA11y: 'Tempo: {{bpm}} uderzeń na minutę',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Tempo, bpm',
  keysA11y: 'Tonacje {{direction}}',
  lowToHigh: 'Od niskich do wysokich',
  highToLow: 'Od wysokich do niskich',
  wholeSong: 'Cała piosenka',
  wholeSongA11y: 'Zaśpiewaj całą piosenkę',
  premium: {
    subtitle: 'Odblokuj nielimitowany dostęp do ćwiczeń',
    unlock: 'Odblokuj',
  },
  menu: {
    label: 'Więcej opcji',
    addToToday: 'Dodaj do dzisiejszej praktyki',
    about: 'O ćwiczeniu',
    added: 'Dodano do dzisiejszej praktyki',
    addedBody: 'Tylko na dziś — plan zostaje bez zmian.',
    alreadyAdded: 'Już w dzisiejszej praktyce',
  },
};
