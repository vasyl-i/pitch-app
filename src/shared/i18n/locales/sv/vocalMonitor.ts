import type { SimpleLocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: SimpleLocaleShape<typeof en> = {
  title: 'Röstmonitor',
  subtitle: 'Sjung vad du vill och se din ton live',
  hint: 'Sjung en valfri ton',
  accuracy: 'Träffsäkerhet',
  stability: 'Stabilitet',
  percent: '{{value}} %',
  level: {
    steady: 'Stadig',
    wobbly: 'Skakig',
    unsteady: 'Ostadig',
  },
  interrupted: 'Pausad en stund — fortsätter…',
  couldNotStart: 'Kunde inte börja lyssna',
};
