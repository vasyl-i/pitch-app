import type { SimpleLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: SimpleLocaleShape<typeof en> = {
  subtitle: 'Übe jede Übung frei, in deinem Tempo.',
  best: 'Best {{score}}',
  speedA11y: 'Tempo {{bpm}} Schläge pro Minute',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Tempo, bpm',
  keysA11y: 'Tonarten {{direction}}',
  lowToHigh: 'Tief nach hoch',
  highToLow: 'Hoch nach tief',
  wholeSong: 'Ganzes Lied',
  wholeSongA11y: 'Das ganze Lied singen',
  premium: {
    subtitle: 'Unbegrenzter Zugriff auf alle Übungen',
    unlock: 'Freischalten',
  },
  menu: {
    label: 'Mehr Optionen',
    addToToday: 'Zum heutigen Training',
    about: 'Über die Übung',
    added: 'Zum heutigen Training hinzugefügt',
    addedBody: 'Nur für heute – dein Plan bleibt gleich.',
    alreadyAdded: 'Schon im heutigen Training',
  },
};
