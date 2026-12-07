import type { SimpleLocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: SimpleLocaleShape<typeof en> = {
  welcome: {
    title: 'Forbedre tonetreffet',
    subtitle: 'Tren øret. Treff tonene presist.\nSe ekte fremgang.',
    cta: 'Kom i gang',
  },
  rangeStart: {
    title: 'La oss finne\nstemmeomfanget ditt',
    subtitle: 'Da kan vi tilpasse hver øvelse\nog skåne stemmen din.',
  },
  results: {
    title: 'Du fant omfanget ditt!',
    subtitle: 'Alle øvelser herfra passer stemmen din.',
    startOver: 'Start på nytt',
    save: 'Lagre og fortsett',
  },
  why: {
    title: 'Hvorfor omfanget teller',
    fitsTitle: 'Tilpasser øvelsene til stemmen din',
    fitsBody: 'Melodier og øvelser flyttes til registeret som faktisk er behagelig for deg.',
    strainTitle: 'Hindrer overanstrengelse',
    strainBody: 'Vi presser deg aldri mot toner som kan gjøre vondt — behagelig slår imponerende.',
    growsTitle: 'Vokser med deg',
    growsBody: 'Når omfanget ditt vokser, legger vi merke til det og tilbyr å oppdatere det — du øver hele tiden helt på grensen av det du får til.',
  },
  goals: {
    title: 'Hva vil du\nforbedre?',
    subtitle: 'Velg alt som passer',
    singInTuneDetail: 'Hold tonen når du synger sanger.',
    hitNotesDetail: 'Hør toner og intervaller tydeligere.',
    feelConfidentDetail: 'Stol på stemmen og syng friere.',
  },
  level: {
    title: 'Hvor mye sangerfaring har du?',
    subtitle: 'Velg det som passer best, så lager vi de mest effektive øvelsene for deg.',
    newbieTitle: 'Jeg er helt ny til å synge',
    newbieDetail: 'Jeg er akkurat i gang.',
    risingStarTitle: 'Jeg har sunget en stund',
    risingStarDetail: 'Jeg kan det grunnleggende og har litt erfaring.',
    headlinerTitle: 'Jeg er en erfaren sanger',
    headlinerDetail: 'Jeg har sunget i årevis.',
    unsureTitle: 'Jeg er usikker',
    unsureDetail: 'Ta en rask økt og finn ut!',
    startFirst: 'Start første øvelse',
    updateNote: 'Vi har lagt til nye øvelser! Si fra om nivået ditt, så lager vi en ny plan med dem.',
  },
  reminder: {
    title: 'Daglig påminnelse',
    subtitle: 'Få varsler som gir raskere\nfremgang.',
    setTime: 'Velg tidspunkt',
  },
};
