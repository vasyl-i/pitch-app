import type { ManyLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: ManyLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Fácil',
    medium: 'Medio',
    hard: 'Difícil',
  },
  verdict: {
    perfect: 'Perfecto',
    sharp: 'Algo alto',
    flat: 'Algo bajo',
    wrong: 'Nota errónea',
    missed: 'Fallada',
  },
  rangeRun: {
    title: '{{title}}: ida y vuelta',
    source: 'Por todo tu registro y de vuelta',
  },
  comparison: {
    improved: '¡Excelente! Cantaste aún mejor sin la guía.',
    held: '¡Buen trabajo! Ya casi puedes cantarlo por tu cuenta.',
    dropped: '¡Bien hecho! Practica con el acompañamiento unas veces más.',
  },
};
