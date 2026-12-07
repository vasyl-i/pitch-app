import type { SimpleLocaleShape } from '../../types';
import type { common as en, nav as enNav } from '../en/common';

export const common: SimpleLocaleShape<typeof en> = {
  back: 'Kembali',
  close: 'Tutup',
  cancel: 'Batal',
  continue: 'Lanjut',
  start: 'Mulai',
  skip: 'Lewati',
  save: 'Simpan',
  tryAgain: 'Coba lagi',
  notNow: 'Nanti saja',
  openSettings: 'Buka Pengaturan',
  delete: 'Hapus',
  and: ' dan ',
  next: 'Berikutnya',
  done: 'Selesai',
  goBack: 'Kembali',
  error: 'Kesalahan',
  tryAgainLater: 'Coba lagi nanti',
  somethingWentWrong: 'Terjadi kesalahan',
  dontShowAgain: 'Jangan tampilkan lagi',
  reminderHour: 'Jam pengingat',
  reminderMinute: 'Menit pengingat',
  minutesShort_one: '{{count}} mnt',
  minutesShort_other: '{{count}} mnt',
  approxSeconds_one: '~{{count}} dtk',
  approxSeconds_other: '~{{count}} dtk',
  approxMinutes_one: '~{{count}} mnt',
  approxMinutes_other: '~{{count}} mnt',
  daysShort_one: '{{count}} hr',
  daysShort_other: '{{count}} hr',
  offline: 'Offline',
  offlineToastTitle: 'Kamu sedang offline',
  offlineToastMessage: 'Kemajuanmu tersimpan di perangkat ini dan akan disinkronkan saat kamu kembali online.',
};

export const nav: SimpleLocaleShape<typeof enNav> = {
  home: 'Beranda',
  exercises: 'Latihan',
  progress: 'Kemajuan',
  account: 'Akun',
};
