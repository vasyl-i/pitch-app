import type { SimpleLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: SimpleLocaleShape<typeof en> = {
  section: 'Kontrol napas',
  sectionTagline: 'Latih udara stabil yang menopang setiap nada.',
  title: '"Sss" panjang',
  subtitle: 'Satu napas, sepanjang kamu bisa',
  rowDescription: 'Desis dalam satu napas selama mungkin',
  best: 'Terbaik {{seconds}} dtk',
  intro: {
    heading: 'Satu napas, satu "sss" panjang',
    body: 'Tarik napas dalam, lalu hembuskan sebagai "sssss" pelan yang stabil selama mungkin. Timer mulai saat kamu mendesis dan berhenti saat desisanmu selesai.',
    goal: 'Sekitar 30 detik sudah hasil yang bagus.',
    start: 'Mulai',
  },
  calibrating: 'Diam sebentar…',
  waiting: 'Tarik napas, lalu mulai "sss"-mu',
  hissing: 'Jaga tetap stabil',
  cantHear: 'Kami belum bisa mendengarmu. Dekatkan ponsel sedikit.',
  tooNoisy: 'Terlalu bising untuk mendengar desisanmu. Cari tempat yang lebih tenang lalu coba lagi.',
  interrupted: 'Dijeda sebentar — melanjutkan…',
  couldNotStart: 'Gagal mulai mendengarkan',
  seconds: '{{value}} dtk',
  result: {
    heading: 'Waktumu',
    newBest: 'Rekor baru!',
    bestSoFar: 'Terbaikmu: {{seconds}} dtk',
    recent: 'Percobaan terakhir',
    tryAgain: 'Coba lagi',
    done: 'Selesai',
  },
};
