import type { SimpleLocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: SimpleLocaleShape<typeof en> = {
  title: 'Stemmonitor',
  subtitle: 'Zing wat je wilt en zie je toon live',
  hint: 'Zing een noot',
  accuracy: 'Zuiverheid',
  stability: 'Stabiliteit',
  percent: '{{value}}%',
  level: {
    steady: 'Stabiel',
    wobbly: 'Wiebelig',
    unsteady: 'Onvast',
  },
  interrupted: 'Even gepauzeerd — we gaan zo verder…',
  couldNotStart: 'Luisteren starten lukte niet',
};
