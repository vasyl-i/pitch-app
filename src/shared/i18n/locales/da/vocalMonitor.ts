import type { SimpleLocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: SimpleLocaleShape<typeof en> = {
  title: 'Stemmemonitor',
  subtitle: 'Syng hvad som helst, og se din tone live',
  hint: 'Syng en tone',
  accuracy: 'Præcision',
  stability: 'Stabilitet',
  percent: '{{value}} %',
  level: {
    steady: 'Stabil',
    wobbly: 'Rystende',
    unsteady: 'Ustabil',
  },
  interrupted: 'På pause et øjeblik — fortsætter…',
  couldNotStart: 'Kunne ikke begynde at lytte',
};
