import type { ManyLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: ManyLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Facile',
    medium: 'Medio',
    hard: 'Difficile',
  },
  verdict: {
    perfect: 'Perfetto',
    sharp: 'Un po’ crescente',
    flat: 'Un po’ calante',
    wrong: 'Nota sbagliata',
    missed: 'Mancata',
  },
  rangeRun: {
    title: '{{title}}: su e giù',
    source: 'Per tutta la tua estensione e ritorno',
  },
  comparison: {
    improved: 'Ottimo! Hai cantato ancora meglio senza la guida.',
    held: 'Bel lavoro! Presto potrai cantarla in autonomia.',
    dropped: 'Bene! Esercitati ancora qualche volta con l’accompagnamento.',
  },
};
