import type { SimpleLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: SimpleLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Kolay',
    medium: 'Orta',
    hard: 'Zor',
  },
  verdict: {
    perfect: 'Mükemmel',
    sharp: 'Biraz tiz',
    flat: 'Biraz pes',
    wrong: 'Yanlış nota',
    missed: 'Kaçırıldı',
  },
  rangeRun: {
    title: '{{title}}: yukarı ve geri',
    source: 'Ses aralığın boyunca yukarı ve geri aşağı',
  },
  comparison: {
    improved: 'Harika! Rehbersiz daha da iyi söyledin.',
    held: 'Çok iyi! Tek başına söylemeye neredeyse hazırsın.',
    dropped: 'Güzel iş! Eşlikle birkaç kez daha çalış.',
  },
};
