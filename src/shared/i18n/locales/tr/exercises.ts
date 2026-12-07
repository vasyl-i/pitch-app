import type { SimpleLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: SimpleLocaleShape<typeof en> = {
  subtitle: 'İstediğin egzersizi kendi hızında çalış.',
  best: 'en iyi {{score}}',
  speedA11y: 'Hız dakikada {{bpm}} vuruş',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Hız, bpm',
  keysA11y: 'Tonlar {{direction}}',
  lowToHigh: 'Pesten tize',
  highToLow: 'Tizden pese',
  wholeSong: 'Tüm şarkı',
  wholeSongA11y: 'Tüm şarkıyı söyle',
  premium: {
    subtitle: 'Egzersizlere sınırsız eriş',
    unlock: 'Aç',
  },
  menu: {
    label: 'Diğer seçenekler',
    addToToday: 'Bugünün pratiğine ekle',
    about: 'Egzersiz hakkında',
    added: 'Bugünün pratiğine eklendi',
    addedBody: 'Sadece bugün için — planın aynı kalır.',
    alreadyAdded: 'Zaten bugünün pratiğinde',
  },
};
