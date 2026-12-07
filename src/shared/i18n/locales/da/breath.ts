import type { SimpleLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: SimpleLocaleShape<typeof en> = {
  section: 'Åndedrætskontrol',
  sectionTagline: 'Opbyg den jævne luftstrøm, som hver tone hviler på.',
  title: 'Lang »sss«',
  subtitle: 'Ét åndedrag, så længe du kan',
  rowDescription: 'Hvæs på ét åndedrag, så længe du kan',
  best: 'Bedst {{seconds}} s',
  intro: {
    heading: 'Ét åndedrag, ét langt »sss«',
    body: 'Træk vejret dybt, og slip så luften ud som et jævnt, stille »sssss«, så længe du kan. Uret starter, når du begynder at hvæse, og stopper, når du holder inde.',
    goal: 'Omkring 30 sekunder er et godt resultat.',
    start: 'Start',
  },
  calibrating: 'Vær stille et øjeblik…',
  waiting: 'Træk vejret, og start dit »sss«',
  hissing: 'Hold den jævn',
  cantHear: 'Vi kan ikke høre dig endnu. Hold telefonen lidt tættere på.',
  tooNoisy: 'Der er for meget støj til at høre dit hvæs. Find et roligere sted, og prøv igen.',
  interrupted: 'På pause et øjeblik — fortsætter…',
  couldNotStart: 'Kunne ikke begynde at lytte',
  seconds: '{{value}} s',
  result: {
    heading: 'Din tid',
    newBest: 'Ny rekord!',
    bestSoFar: 'Din bedste: {{seconds}} s',
    recent: 'Seneste forsøg',
    tryAgain: 'Prøv igen',
    done: 'Færdig',
  },
};
