import type { SimpleLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: SimpleLocaleShape<typeof en> = {
  subtitle: 'Latih apa saja dengan bebas, sesuai tempomu.',
  best: 'terbaik {{score}}',
  speedA11y: 'Kecepatan {{bpm}} ketukan per menit',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Kecepatan, bpm',
  keysA11y: 'Nada dasar {{direction}}',
  lowToHigh: 'Rendah ke tinggi',
  highToLow: 'Tinggi ke rendah',
  wholeSong: 'Seluruh lagu',
  wholeSongA11y: 'Nyanyikan seluruh lagu',
  premium: {
    subtitle: 'Akses tanpa batas ke semua latihan',
    unlock: 'Buka',
  },
  menu: {
    label: 'Opsi lainnya',
    addToToday: 'Tambah ke latihan hari ini',
    about: 'Tentang latihan',
    added: 'Ditambahkan ke latihan hari ini',
    addedBody: 'Hanya untuk hari ini — rencanamu tidak berubah.',
    alreadyAdded: 'Sudah ada di latihan hari ini',
  },
};
