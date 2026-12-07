import type { ManyLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: ManyLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Fácil',
    medium: 'Médio',
    hard: 'Difícil',
  },
  verdict: {
    perfect: 'Perfeito',
    sharp: 'Levemente agudo',
    flat: 'Levemente grave',
    wrong: 'Nota errada',
    missed: 'Perdida',
  },
  rangeRun: {
    title: '{{title}}: subir e descer',
    source: 'Por toda a sua extensão e de volta para baixo',
  },
  comparison: {
    improved: 'Excelente! Você cantou ainda melhor sem a guia.',
    held: 'Muito bem! Você está quase pronto para cantar sozinho.',
    dropped: 'Bom trabalho! Pratique mais algumas vezes com o acompanhamento.',
  },
};
