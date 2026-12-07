import type { ManyLocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: ManyLocaleShape<typeof en> = {
  title: 'Moniteur vocal',
  subtitle: 'Chante ce que tu veux et vois ta justesse en direct',
  hint: 'Chante une note',
  accuracy: 'Justesse',
  stability: 'Stabilité',
  percent: '{{value}} %',
  level: {
    steady: 'Stable',
    wobbly: 'Tremblant',
    unsteady: 'Instable',
  },
  interrupted: 'Pause un instant — reprise…',
  couldNotStart: 'Impossible de lancer l’écoute',
};
