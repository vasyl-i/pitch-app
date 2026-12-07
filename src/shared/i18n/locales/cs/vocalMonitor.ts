import type { LocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: LocaleShape<typeof en> = {
  title: 'Hlasový monitor',
  subtitle: 'Zpívej cokoli a sleduj intonaci živě',
  hint: 'Zazpívej libovolný tón',
  accuracy: 'Přesnost',
  stability: 'Stálost',
  percent: '{{value}} %',
  level: {
    steady: 'Pevný',
    wobbly: 'Chvějivý',
    unsteady: 'Nejistý',
  },
  interrupted: 'Krátká pauza — hned pokračujeme…',
  couldNotStart: 'Poslech se nepodařilo spustit',
};
