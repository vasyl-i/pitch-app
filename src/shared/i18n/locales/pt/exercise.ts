import type { PtLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: PtLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Fácil',
    medium: 'Médio',
    hard: 'Difícil',
  },
  verdict: {
    perfect: 'Perfeito',
    sharp: 'Ligeiramente agudo',
    flat: 'Ligeiramente grave',
    wrong: 'Nota errada',
    missed: 'Falhada',
  },
  rangeRun: {
    title: '{{title}}: subir e descer',
    source: 'Por todo o seu registo e de volta para baixo',
  },
  comparison: {
    improved: 'Excelente! Cantou ainda melhor sem a guia.',
    held: 'Muito bem! Está quase pronto para cantar sozinho.',
    dropped: 'Bom trabalho! Pratique mais algumas vezes com o acompanhamento.',
  },
};
