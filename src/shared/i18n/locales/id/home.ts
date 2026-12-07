import type { SimpleLocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: SimpleLocaleShape<typeof en> = {
  heading: 'Ayo latihan 🎧️️',
  monitorBanner: {
    title: 'Lihat suaramu langsung',
    subtitle: 'Bernyanyilah bebas dan pantau tiap nada',
  },
  practice: 'Latihan',
  shine: {
    title: 'Temukan. Tepatkan. Bersinar!',
    body: 'Latihan sedikit tiap hari dan lihat bedanya!',
  },
  redo: {
    title: 'Ulangi latihan?',
    message: 'Hasil sebelumnya untuk latihan ini akan dihapus.',
  },
  plan: {
    title: 'Rencana hari ini',
    morePractice: 'Latihan lagi',
    preparing: 'Menyiapkan sesi hari ini…',
    complete: 'Latihan selesai — kerja bagus hari ini.',
    completeExplore: 'Latihan selesai — kerja bagus. Kembali besok, atau jelajahi bebas di bawah.',
    continue: 'Lanjutkan latihan hari ini',
    start: 'Mulai latihan hari ini',
  },
  status: {
    completed: 'Selesai',
    inProgress: 'Berlangsung',
    ready: 'Siap',
  },
  stats: {
    accuracy: 'Ketepatan',
    inARow: 'Berturut-turut',
    practiceTime: 'Waktu latihan',
  },
  progress: {
    title: 'Kemajuanmu',
  },
  exerciseDescription: {
    noteEcho: 'Dengar nada, nyanyikan kembali',
    pitchMemory: 'Dengar nada, nyanyikan lagi dalam 1 menit',
    singInterval: 'Dengar interval, nyanyikan kembali',
    melodyEcho: 'Dengar tangga nada, nyanyikan kembali',
    chordTones: 'Dengar nada-nada penyusun akor',
    majorMinor: 'Dengar dan bedakan mayor dari minor',
    oddOneOut: 'Temukan nada yang berbeda',
    finishMelody: 'Dengar melodi, nyanyikan nada terakhir',
    echoInterval: 'Dengar interval, tirukan kembali',
  },
  firstDay: {
    title: 'Latihan pertamamu',
    subtitle: 'Selesaikan untuk membuat rencana mingguanmu',
  },
};
