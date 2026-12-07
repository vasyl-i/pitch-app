import type { SimpleLocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: SimpleLocaleShape<typeof en> = {
  title: 'Monitor vokal',
  subtitle: 'Nyanyi apa saja dan lihat nadamu langsung',
  hint: 'Nyanyikan nada apa saja',
  accuracy: 'Ketepatan',
  stability: 'Kestabilan',
  percent: '{{value}}%',
  level: {
    steady: 'Stabil',
    wobbly: 'Goyah',
    unsteady: 'Tak stabil',
  },
  interrupted: 'Dijeda sebentar — melanjutkan…',
  couldNotStart: 'Gagal mulai mendengarkan',
};
