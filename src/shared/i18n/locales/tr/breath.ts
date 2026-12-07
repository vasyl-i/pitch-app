import type { SimpleLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: SimpleLocaleShape<typeof en> = {
  section: 'Nefes kontrolü',
  sectionTagline: 'Her notanın üstünde durduğu sabit nefesi geliştir.',
  title: 'Uzun “sss”',
  subtitle: 'Tek nefes, olabildiğince uzun',
  rowDescription: 'Tek nefeste olabildiğince uzun tıslat',
  best: 'En iyi {{seconds}} sn',
  intro: {
    heading: 'Tek nefes, uzun bir “sss”',
    body: 'Derin bir nefes al, sonra olabildiğince uzun süre sabit ve sessiz bir “sssss” ile ver. Süre tıslamanla başlar, bitince durur.',
    goal: 'Yaklaşık 30 saniye iyi bir sonuç.',
    start: 'Başla',
  },
  calibrating: 'Bir an sessiz kal…',
  waiting: 'Nefes al, sonra “sss” yapmaya başla',
  hissing: 'Sabit tut',
  cantHear: 'Seni henüz duyamıyoruz. Telefonu biraz yaklaştır.',
  tooNoisy: 'Burası tıslamanı duymak için çok gürültülü. Daha sessiz bir yer bul ve tekrar dene.',
  interrupted: 'Kısa bir duraklama — devam ediliyor…',
  couldNotStart: 'Dinleme başlatılamadı',
  seconds: '{{value}} sn',
  result: {
    heading: 'Süren',
    newBest: 'Yeni rekor!',
    bestSoFar: 'En iyin: {{seconds}} sn',
    recent: 'Son denemeler',
    tryAgain: 'Tekrar dene',
    done: 'Bitti',
  },
};
