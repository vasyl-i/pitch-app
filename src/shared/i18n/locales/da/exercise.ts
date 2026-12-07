import type { SimpleLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: SimpleLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Let',
    medium: 'Middel',
    hard: 'Svær',
  },
  verdict: {
    perfect: 'Perfekt',
    sharp: 'Lidt for høj',
    flat: 'Lidt for lav',
    wrong: 'Forkert tone',
    missed: 'Ikke ramt',
  },
  rangeRun: {
    title: '{{title}}: op og ned igen',
    source: 'Gennem dit stemmeomfang og tilbage',
  },
  comparison: {
    improved: 'Fremragende! Du sang endnu bedre uden guiden.',
    held: 'Flot! Du er næsten klar til at synge det selv.',
    dropped: 'Godt gået! Øv et par gange mere med akkompagnement.',
  },
};
