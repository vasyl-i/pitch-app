import type { SimpleLocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: SimpleLocaleShape<typeof en> = {
  reminders: [
    { title: 'Tak sempat latihan penuh?', body: 'Lima menit cukup untuk menyapa suaramu hari ini.' },
    { title: 'Terdengar bedanya? 👂', body: 'Kembali untuk latihan nada hari ini dan lihat kemajuanmu.' },
    { title: 'Satu nada lebih dekat 🎵', body: 'Bangun ketepatan nadamu lewat latihan kecil.' },
    { title: 'Gym vokalmu memanggil 🎤', body: 'Siap latihan singkat? Nada berikutnya sudah menunggu.' },
    { title: 'Suaramu tumbuh lewat latihan. 🎶', body: 'Latihan kecil. Langkah berarti.' },
    { title: 'Yuk, buat nada-nada itu jadi milikmu.', body: 'Lima menit. Satu kemenangan kecil.' },
    { title: 'Terobosan berikutnya dimulai dari satu nada.', body: 'Jaga telingamu tetap penasaran. 👂' },
    { title: 'Siap menemukan nadamu?', body: 'Suaramu layak dapat lima menit hari ini.' },
  ],
  catchUp: [
    { title: 'Sedikit musik sebelum hari berakhir 🌙', body: 'Luangkan lima menit untuk dirimu dan suaramu.' },
    { title: 'Setiap kembalinya berarti 🩵', body: 'Terlewat sehari? Tak apa. Lanjut dari tempat terakhir.' },
  ],
  screen: {
    title: 'Semua sudah terbaca',
    body: 'Belum ada yang baru. Pengingat latihan dan kabar terbaru muncul di sini.',
  },
  channel: {
    name: 'Pengingat latihan',
    description: 'Pengingat latihan harian',
  },
};
