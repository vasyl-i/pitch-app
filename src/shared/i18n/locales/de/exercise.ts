import type { SimpleLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: SimpleLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Leicht',
    medium: 'Mittel',
    hard: 'Schwer',
  },
  verdict: {
    perfect: 'Perfekt',
    sharp: 'Etwas zu hoch',
    flat: 'Etwas zu tief',
    wrong: 'Falscher Ton',
    missed: 'Verpasst',
  },
  rangeRun: {
    title: '{{title}}: hoch und zurück',
    source: 'Durch deinen Stimmumfang und zurück',
  },
  comparison: {
    improved: 'Super! Ohne Guide hast du sogar besser gesungen.',
    held: 'Klasse! Du bist fast bereit, allein zu singen.',
    dropped: 'Gut gemacht! Üb noch ein paar Mal mit Begleitung.',
  },
};
