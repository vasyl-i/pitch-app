import type { SimpleLocaleShape } from '../../types';
import type { common as en, nav as enNav } from '../en/common';

export const common: SimpleLocaleShape<typeof en> = {
  back: 'Geri',
  close: 'Kapat',
  cancel: 'Vazgeç',
  continue: 'Devam',
  start: 'Başla',
  skip: 'Atla',
  save: 'Kaydet',
  tryAgain: 'Tekrar dene',
  notNow: 'Şimdi değil',
  openSettings: 'Ayarları aç',
  delete: 'Sil',
  and: ' ve ',
  next: 'İleri',
  done: 'Bitti',
  goBack: 'Geri dön',
  error: 'Hata',
  tryAgainLater: 'Lütfen daha sonra tekrar dene',
  somethingWentWrong: 'Bir şeyler ters gitti',
  dontShowAgain: 'Bir daha gösterme',
  reminderHour: 'Hatırlatıcı saati',
  reminderMinute: 'Hatırlatıcı dakikası',
  minutesShort_one: '{{count}} dk',
  minutesShort_other: '{{count}} dk',
  approxSeconds_one: '~{{count}} sn',
  approxSeconds_other: '~{{count}} sn',
  approxMinutes_one: '~{{count}} dk',
  approxMinutes_other: '~{{count}} dk',
  daysShort_one: '{{count}} g',
  daysShort_other: '{{count}} g',
  offline: 'Çevrimdışı',
  offlineToastTitle: 'Çevrimdışısın',
  offlineToastMessage: 'İlerlemen bu cihazda kayıtlı ve tekrar çevrimiçi olunca eşitlenecek.',
};

export const nav: SimpleLocaleShape<typeof enNav> = {
  home: 'Ana sayfa',
  exercises: 'Egzersizler',
  progress: 'İlerleme',
  account: 'Hesap',
};
