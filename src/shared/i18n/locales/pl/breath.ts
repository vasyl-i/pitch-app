import type { LocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: LocaleShape<typeof en> = {
  section: 'Kontrola oddechu',
  sectionTagline: 'Zbuduj stabilny strumień powietrza, na którym opiera się każdy dźwięk.',
  title: 'Długie „sss”',
  subtitle: 'Jeden oddech, jak najdłużej',
  rowDescription: 'Syczysz na jednym wydechu, jak długo się da',
  best: 'Rekord {{seconds}} s',
  intro: {
    heading: 'Jeden oddech, jedno długie „sss”',
    body: 'Weź głęboki oddech i wypuszczaj powietrze równym, cichym „sssss” tak długo, jak się da. Czas rusza z Twoim syczeniem i staje, gdy skończysz.',
    goal: 'Dobry wynik to około 30 sekund.',
    start: 'Start',
  },
  calibrating: 'Chwilę poczekaj w ciszy…',
  waiting: 'Weź wdech i zacznij „sss”',
  hissing: 'Trzymaj równo',
  cantHear: 'Jeszcze Cię nie słyszymy. Przybliż telefon.',
  tooNoisy: 'Jest tu zbyt głośno, by usłyszeć syczenie. Znajdź cichsze miejsce i spróbuj ponownie.',
  interrupted: 'Krótka pauza — zaraz wznawiamy…',
  couldNotStart: 'Nie udało się włączyć nasłuchu',
  seconds: '{{value}} s',
  result: {
    heading: 'Twój czas',
    newBest: 'Nowy rekord!',
    bestSoFar: 'Twój rekord: {{seconds}} s',
    recent: 'Ostatnie próby',
    tryAgain: 'Jeszcze raz',
    done: 'Gotowe',
  },
};
