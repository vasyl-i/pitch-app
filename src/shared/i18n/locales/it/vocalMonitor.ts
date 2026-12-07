import type { ManyLocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: ManyLocaleShape<typeof en> = {
  title: 'Monitor vocale',
  subtitle: 'Canta qualsiasi cosa e guarda l’intonazione dal vivo',
  hint: 'Canta una nota qualsiasi',
  accuracy: 'Precisione',
  stability: 'Stabilità',
  percent: '{{value}}%',
  level: {
    steady: 'Stabile',
    wobbly: 'Ondeggiante',
    unsteady: 'Instabile',
  },
  interrupted: 'In pausa per un momento — riprendo…',
  couldNotStart: 'Impossibile avviare l’ascolto',
};
