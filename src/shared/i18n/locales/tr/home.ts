import type { SimpleLocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: SimpleLocaleShape<typeof en> = {
  heading: 'Hadi çalışalım 🎧️️',
  monitorBanner: {
    title: 'Sesini canlı gör',
    subtitle: 'Özgürce söyle, her notayı izle',
  },
  practice: 'Pratik',
  shine: {
    title: 'Bul. Tuttur. Parla!',
    body: 'Her gün biraz çalış, farkı gör!',
  },
  redo: {
    title: 'Egzersiz tekrarlansın mı?',
    message: 'Bu egzersizin önceki sonuçları silinecek.',
  },
  plan: {
    title: 'Bugünün planı',
    morePractice: 'Daha fazla pratik',
    preparing: 'Bugünün oturumu hazırlanıyor…',
    complete: 'Pratik tamam — bugün harikaydın.',
    completeExplore: 'Pratik tamam — harikaydın. Yarın gel ya da aşağıdan özgürce keşfet.',
    continue: 'Bugünün pratiğine devam et',
    start: 'Bugünün pratiğini başlat',
  },
  status: {
    completed: 'Tamamlandı',
    inProgress: 'Devam ediyor',
    ready: 'Hazır',
  },
  stats: {
    accuracy: 'Doğruluk',
    inARow: 'Üst üste',
    practiceTime: 'Pratik süresi',
  },
  progress: {
    title: 'İlerlemen',
  },
  exerciseDescription: {
    noteEcho: 'Bir nota dinle, geri söyle',
    pitchMemory: 'Bir nota dinle, 1 dakika sonra geri söyle',
    singInterval: 'Bir aralık dinle, geri söyle',
    melodyEcho: 'Bir gam dinle, geri söyle',
    chordTones: 'Akorun seslerini dinle ve söyle',
    majorMinor: 'Dinle, majörü minörden ayır',
    oddOneOut: 'Uymayan notayı bul',
    finishMelody: 'Bir melodi dinle, son notayı söyle',
    echoInterval: 'Bir aralık dinle, aynısını söyle',
  },
  firstDay: {
    title: 'İlk pratiğin',
    subtitle: 'Haftalık planın için bitir',
  },
};
