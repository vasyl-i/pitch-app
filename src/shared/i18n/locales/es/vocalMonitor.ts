import type { ManyLocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: ManyLocaleShape<typeof en> = {
  title: 'Monitor vocal',
  subtitle: 'Canta lo que quieras y mira tu tono en vivo',
  hint: 'Canta cualquier nota',
  accuracy: 'Precisión',
  stability: 'Estabilidad',
  percent: '{{value}}%',
  level: {
    steady: 'Firme',
    wobbly: 'Tembloroso',
    unsteady: 'Inestable',
  },
  interrupted: 'En pausa un momento — retomando…',
  couldNotStart: 'No se pudo empezar a escuchar',
};
