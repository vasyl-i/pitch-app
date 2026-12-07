import type { SimpleLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: SimpleLocaleShape<typeof en> = {
  section: 'Ademcontrole',
  sectionTagline: 'Bouw de rustige adem waar elke noot op rijdt.',
  title: 'Lange “sss”',
  subtitle: 'Eén adem, zo lang je kunt',
  rowDescription: 'Sis op één adem, zo lang je kunt',
  best: 'Beste {{seconds}} s',
  intro: {
    heading: 'Eén adem, één lange “sss”',
    body: 'Adem diep in en laat de lucht rustig weglopen als een zachte “sssss”, zo lang je kunt. De timer start met je sis en stopt als die ophoudt.',
    goal: 'Rond de 30 seconden is een goed resultaat.',
    start: 'Start',
  },
  calibrating: 'Wees heel even stil…',
  waiting: 'Adem in en begin je “sss”',
  hissing: 'Houd het rustig',
  cantHear: 'We horen je nog niet. Houd je telefoon wat dichterbij.',
  tooNoisy: 'Het is hier te druk om je sis te horen. Zoek een rustigere plek en probeer opnieuw.',
  interrupted: 'Even gepauzeerd — we gaan zo verder…',
  couldNotStart: 'Luisteren starten lukte niet',
  seconds: '{{value}} s',
  result: {
    heading: 'Jouw tijd',
    newBest: 'Nieuw record!',
    bestSoFar: 'Jouw beste: {{seconds}} s',
    recent: 'Recente pogingen',
    tryAgain: 'Opnieuw',
    done: 'Klaar',
  },
};
