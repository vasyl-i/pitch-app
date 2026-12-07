import type { SimpleLocaleShape } from '../../types';
import type { vocalMonitor as en } from '../en/vocalMonitor';

export const vocalMonitor: SimpleLocaleShape<typeof en> = {
  title: 'Ses monitörü',
  subtitle: 'İstediğini söyle, perdeni canlı gör',
  hint: 'Herhangi bir nota söyle',
  accuracy: 'Doğruluk',
  stability: 'Kararlılık',
  percent: '%{{value}}',
  level: {
    steady: 'Sabit',
    wobbly: 'Titrek',
    unsteady: 'Dengesiz',
  },
  interrupted: 'Kısa bir duraklama — devam ediliyor…',
  couldNotStart: 'Dinleme başlatılamadı',
};
