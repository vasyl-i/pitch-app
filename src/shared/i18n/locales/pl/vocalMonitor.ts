import type { LocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: LocaleShape<typeof en> = {
  title: 'Monitor głosu',
  subtitle: 'Śpiewaj, co chcesz, i śledź dźwięk na żywo',
  hint: 'Zaśpiewaj dowolną nutę',
  accuracy: 'Celność',
  stability: 'Stabilność',
  percent: '{{value}}%',
  level: {
    steady: 'Stabilnie',
    wobbly: 'Chwiejnie',
    unsteady: 'Niestabilnie',
  },
  interrupted: 'Krótka pauza — zaraz wznawiamy…',
  couldNotStart: 'Nie udało się włączyć nasłuchu',
};
