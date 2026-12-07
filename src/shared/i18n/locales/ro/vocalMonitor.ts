import type { FewLocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: FewLocaleShape<typeof en> = {
  title: 'Monitor vocal',
  subtitle: 'Cântă orice și vezi intonația live',
  hint: 'Cântă orice notă',
  accuracy: 'Acuratețe',
  stability: 'Stabilitate',
  percent: '{{value}}%',
  level: {
    steady: 'Stabil',
    wobbly: 'Tremurat',
    unsteady: 'Instabil',
  },
  interrupted: 'Pauză scurtă — se reia…',
  couldNotStart: 'Nu s-a putut porni ascultarea',
};
