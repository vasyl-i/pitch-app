import type { SimpleLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: SimpleLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Makkelijk',
    medium: 'Gemiddeld',
    hard: 'Moeilijk',
  },
  verdict: {
    perfect: 'Perfect',
    sharp: 'Iets te hoog',
    flat: 'Iets te laag',
    wrong: 'Verkeerde noot',
    missed: 'Gemist',
  },
  rangeRun: {
    title: '{{title}}: op en neer',
    source: 'Door je bereik en weer terug',
  },
  comparison: {
    improved: 'Top! Zonder gids zong je zelfs beter.',
    held: 'Goed gedaan! Je bent bijna klaar om het zelf te zingen.',
    dropped: 'Mooi werk! Oefen nog een paar keer met begeleiding.',
  },
};
