import type { SimpleLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: SimpleLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Lett',
    medium: 'Middels',
    hard: 'Vanskelig',
  },
  verdict: {
    perfect: 'Perfekt',
    sharp: 'Litt for høy',
    flat: 'Litt for lav',
    wrong: 'Feil tone',
    missed: 'Bom',
  },
  rangeRun: {
    title: '{{title}}: opp og ned',
    source: 'Gjennom omfanget ditt og ned igjen',
  },
  comparison: {
    improved: 'Utmerket! Du sang enda bedre uten guiden.',
    held: 'Flott jobba! Du er nesten klar til å synge det på egen hånd.',
    dropped: 'Bra jobba! Øv noen ganger til med komp.',
  },
};
