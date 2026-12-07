import type { SimpleLocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: SimpleLocaleShape<typeof en> = {
  welcome: {
    title: 'Zing zuiverder',
    subtitle: 'Train je gehoor. Raak de noten precies.\nZie echte vooruitgang.',
    cta: 'Aan de slag',
  },
  rangeStart: {
    title: 'Laten we je\nstembereik ontdekken',
    subtitle: 'Zo passen we elke oefening aan\nen beschermen we je stem.',
  },
  results: {
    title: 'Je hebt je bereik gevonden!',
    subtitle: 'Elke oefening past vanaf nu bij jouw stem.',
    startOver: 'Opnieuw beginnen',
    save: 'Opslaan en doorgaan',
  },
  why: {
    title: 'Waarom je bereik ertoe doet',
    fitsTitle: 'Elke oefening past bij je stem',
    fitsBody: 'Melodieën en oefeningen schuiven naar het register dat voor jou echt comfortabel is.',
    strainTitle: 'Houdt je uit de spanning',
    strainBody: 'We duwen je nooit naar noten die pijn kunnen doen — comfortabel gaat voor indrukwekkend.',
    growsTitle: 'Groeit met je mee',
    growsBody: 'Groeit je bereik, dan merken we dat en bieden we aan het bij te werken — zo blijf je oefenen op de rand van je kunnen.',
  },
  goals: {
    title: 'Wat wil je\nverbeteren?',
    subtitle: 'Kies wat past',
    singInTuneDetail: 'Zuiver blijven bij het zingen van liedjes.',
    hitNotesDetail: 'Noten en intervallen helderder horen.',
    feelConfidentDetail: 'Je stem vertrouwen en vrijer zingen.',
  },
  level: {
    title: 'Hoeveel zangervaring heb je?',
    subtitle: 'Kies wat het best bij je past, dan maken we de beste oefeningen voor je klaar.',
    newbieTitle: 'Ik ben helemaal nieuw met zingen',
    newbieDetail: 'Ik begin net.',
    risingStarTitle: 'Ik zing al een tijdje',
    risingStarDetail: 'Ik ken de basis en heb wat ervaring.',
    headlinerTitle: 'Ik ben een ervaren zanger',
    headlinerDetail: 'Ik zing al jaren.',
    unsureTitle: 'Ik weet het niet',
    unsureDetail: 'Doe een korte workout en ontdek het!',
    startFirst: 'Start je eerste oefening',
    updateNote: 'We hebben nieuwe oefeningen! Vertel je niveau en we maken een nieuw plan voor je.',
  },
  reminder: {
    title: 'Dagelijkse herinnering',
    subtitle: 'Ontvang meldingen om sneller\nvooruit te gaan.',
    setTime: 'Tijd instellen',
  },
};
