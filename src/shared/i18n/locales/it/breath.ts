import type { ManyLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: ManyLocaleShape<typeof en> = {
  section: 'Controllo del fiato',
  sectionTagline: 'Costruisci l’aria costante su cui poggia ogni nota.',
  title: '«Sss» lunga',
  subtitle: 'Un solo respiro, il più a lungo possibile',
  rowDescription: 'Soffia «sss» in un respiro, il più a lungo possibile',
  best: 'Record {{seconds}} s',
  intro: {
    heading: 'Un respiro, una lunga «sss»',
    body: 'Fai un respiro profondo, poi lascialo uscire come una «sssss» leggera e costante, il più a lungo possibile. Il timer parte con il tuo soffio e si ferma quando finisce.',
    goal: 'Circa 30 secondi è un ottimo risultato.',
    start: 'Inizia',
  },
  calibrating: 'Resta in silenzio un attimo…',
  waiting: 'Inspira, poi inizia la tua «sss»',
  hissing: 'Mantienila costante',
  cantHear: 'Non ti sentiamo ancora. Avvicina un po’ il telefono.',
  tooNoisy: 'C’è troppo rumore per sentire il tuo soffio. Cerca un posto più tranquillo e riprova.',
  interrupted: 'In pausa per un momento — riprendo…',
  couldNotStart: 'Impossibile avviare l’ascolto',
  seconds: '{{value}} s',
  result: {
    heading: 'Il tuo tempo',
    newBest: 'Nuovo record!',
    bestSoFar: 'Il tuo record: {{seconds}} s',
    recent: 'Ultimi tentativi',
    tryAgain: 'Riprova',
    done: 'Fine',
  },
};
