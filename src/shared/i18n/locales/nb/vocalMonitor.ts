import type { SimpleLocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: SimpleLocaleShape<typeof en> = {
  title: 'Stemmemonitor',
  subtitle: 'Syng hva som helst og se tonehøyden live',
  hint: 'Syng en tone',
  accuracy: 'Treff',
  stability: 'Stabilitet',
  percent: '{{value}} %',
  level: {
    steady: 'Stødig',
    wobbly: 'Vaklende',
    unsteady: 'Ustø',
  },
  interrupted: 'Satt på pause et øyeblikk — fortsetter…',
  couldNotStart: 'Kunne ikke starte lyttingen',
};
