import type { SimpleLocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: SimpleLocaleShape<typeof en> = {
  title: 'Stimm-Monitor',
  subtitle: 'Sing irgendwas und sieh deine Tonhöhe live',
  hint: 'Sing einen beliebigen Ton',
  accuracy: 'Genauigkeit',
  stability: 'Stabilität',
  percent: '{{value}}%',
  level: {
    steady: 'Stabil',
    wobbly: 'Wackelig',
    unsteady: 'Unruhig',
  },
  interrupted: 'Kurz pausiert – es geht gleich weiter …',
  couldNotStart: 'Zuhören konnte nicht starten',
};
