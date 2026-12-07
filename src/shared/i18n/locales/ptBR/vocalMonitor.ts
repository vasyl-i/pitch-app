import type { ManyLocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: ManyLocaleShape<typeof en> = {
  title: 'Monitor vocal',
  subtitle: 'Cante o que quiser e veja sua afinação ao vivo',
  hint: 'Cante uma nota qualquer',
  accuracy: 'Precisão',
  stability: 'Estabilidade',
  percent: '{{value}}%',
  level: {
    steady: 'Estável',
    wobbly: 'Instável',
    unsteady: 'Muito instável',
  },
  interrupted: 'Pausa breve — retomando…',
  couldNotStart: 'Não foi possível começar a ouvir',
};
