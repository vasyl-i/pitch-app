import type { LocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: LocaleShape<typeof en> = {
  section: 'Řízení dechu',
  sectionTagline: 'Vybuduj stálý dech, na kterém každý tón stojí.',
  title: 'Dlouhé „sss“',
  subtitle: 'Jeden dech, co nejdéle',
  rowDescription: 'Syč na jeden dech co nejdéle',
  best: 'Rekord {{seconds}} s',
  intro: {
    heading: 'Jeden dech, dlouhé „sss“',
    body: 'Zhluboka se nadechni a pak pusť vzduch rovnoměrným tichým „sssss“ co nejdéle. Čas se spustí se syčením a zastaví, když skončíš.',
    goal: 'Dobrý výsledek je kolem 30 sekund.',
    start: 'Začít',
  },
  calibrating: 'Chvilku zůstaň potichu…',
  waiting: 'Nadechni se a začni „sss“',
  hissing: 'Drž to rovnoměrně',
  cantHear: 'Zatím tě neslyšíme. Přidrž telefon blíž.',
  tooNoisy: 'Je tu moc hluku, syčení neslyšíme. Najdi klidnější místo a zkus to znovu.',
  interrupted: 'Krátká pauza — hned pokračujeme…',
  couldNotStart: 'Poslech se nepodařilo spustit',
  seconds: '{{value}} s',
  result: {
    heading: 'Tvůj čas',
    newBest: 'Nový rekord!',
    bestSoFar: 'Tvůj rekord: {{seconds}} s',
    recent: 'Poslední pokusy',
    tryAgain: 'Zkusit znovu',
    done: 'Hotovo',
  },
};
