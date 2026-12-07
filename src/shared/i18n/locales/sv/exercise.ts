import type { SimpleLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: SimpleLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Lätt',
    medium: 'Medel',
    hard: 'Svår',
  },
  verdict: {
    perfect: 'Perfekt',
    sharp: 'Lite för högt',
    flat: 'Lite för lågt',
    wrong: 'Fel ton',
    missed: 'Missad',
  },
  rangeRun: {
    title: '{{title}}: upp och ner',
    source: 'Genom ditt omfång och tillbaka ner',
  },
  comparison: {
    improved: 'Fantastiskt! Du sjöng ännu bättre utan guiden.',
    held: 'Bra jobbat! Du är nästan redo att sjunga själv.',
    dropped: 'Snyggt! Öva några gånger till med ackompanjemang.',
  },
};
