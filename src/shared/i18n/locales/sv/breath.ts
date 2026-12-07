import type { SimpleLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: SimpleLocaleShape<typeof en> = {
  section: 'Andningskontroll',
  sectionTagline: 'Bygg den jämna luften som varje ton vilar på.',
  title: 'Långt "sss"',
  subtitle: 'En andning, så länge du kan',
  rowDescription: 'Väs på en andning så länge du kan',
  best: 'Bäst {{seconds}} s',
  intro: {
    heading: 'En andning, ett långt "sss"',
    body: 'Ta ett djupt andetag och släpp ut luften som ett jämnt, tyst "sssss" så länge du kan. Tiden startar när du börjar väsa och stannar när du slutar.',
    goal: 'Ungefär 30 sekunder är ett bra resultat.',
    start: 'Starta',
  },
  calibrating: 'Var tyst en stund…',
  waiting: 'Andas in och börja sedan ditt "sss"',
  hissing: 'Håll det jämnt',
  cantHear: 'Vi hör dig inte än. Håll telefonen lite närmare.',
  tooNoisy: 'Det är för bullrigt här för att höra ditt väsande. Hitta en tystare plats och försök igen.',
  interrupted: 'Pausad en stund — fortsätter…',
  couldNotStart: 'Kunde inte börja lyssna',
  seconds: '{{value}} s',
  result: {
    heading: 'Din tid',
    newBest: 'Nytt rekord!',
    bestSoFar: 'Ditt bästa: {{seconds}} s',
    recent: 'Senaste försök',
    tryAgain: 'Försök igen',
    done: 'Klar',
  },
};
