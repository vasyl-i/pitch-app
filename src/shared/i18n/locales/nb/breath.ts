import type { SimpleLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: SimpleLocaleShape<typeof en> = {
  section: 'Pustekontroll',
  sectionTagline: 'Bygg den jevne luftstrømmen hver tone hviler på.',
  title: 'Lang «sss»',
  subtitle: 'Ett pust, så lenge du klarer',
  rowDescription: 'Hvess på ett pust så lenge du klarer',
  best: 'Beste {{seconds}} s',
  intro: {
    heading: 'Ett pust, én lang «sss»',
    body: 'Ta et dypt pust, og slipp det ut som en jevn, stille «sssss» så lenge du klarer. Tiden starter når du begynner å hvese, og stopper når du slutter.',
    goal: 'Rundt 30 sekunder er et bra resultat.',
    start: 'Start',
  },
  calibrating: 'Vær stille et øyeblikk…',
  waiting: 'Pust inn, og start «sss»-en',
  hissing: 'Hold den jevn',
  cantHear: 'Vi hører deg ikke ennå. Hold telefonen litt nærmere.',
  tooNoisy: 'Det er for bråkete her til å høre hvesingen. Finn et roligere sted og prøv igjen.',
  interrupted: 'Satt på pause et øyeblikk — fortsetter…',
  couldNotStart: 'Kunne ikke starte lyttingen',
  seconds: '{{value}} s',
  result: {
    heading: 'Tiden din',
    newBest: 'Ny rekord!',
    bestSoFar: 'Din beste: {{seconds}} s',
    recent: 'Siste forsøk',
    tryAgain: 'Prøv igjen',
    done: 'Ferdig',
  },
};
