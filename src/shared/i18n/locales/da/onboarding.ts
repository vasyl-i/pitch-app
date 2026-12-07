import type { SimpleLocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: SimpleLocaleShape<typeof en> = {
  welcome: {
    title: 'Syng mere rent',
    subtitle: 'Træn dit øre. Ram tonerne præcist.\nSe rigtige fremskridt.',
    cta: 'Kom i gang',
  },
  rangeStart: {
    title: 'Lad os finde dit\nstemmeomfang',
    subtitle: 'Det hjælper os med at tilpasse hver øvelse\nog passe på din stemme.',
  },
  results: {
    title: 'Du har fundet dit omfang!',
    subtitle: 'Alle øvelser herfra passer til din stemme.',
    startOver: 'Start forfra',
    save: 'Gem og fortsæt',
  },
  why: {
    title: 'Derfor er dit omfang vigtigt',
    fitsTitle: 'Tilpasser alle øvelser til din stemme',
    fitsBody: 'Melodier og øvelser flytter sig til det leje, der er behageligt for dig.',
    strainTitle: 'Holder dig fra at overanstrenge dig',
    strainBody: 'Vi presser dig aldrig mod toner, der kan gøre ondt — behageligt slår imponerende.',
    growsTitle: 'Vokser med dig',
    growsBody: 'Når dit omfang vokser, opdager vi det og tilbyder at opdatere det — så du bliver ved med at træne i kanten af dit kunnen.',
  },
  goals: {
    title: 'Hvad vil du gerne\nblive bedre til?',
    subtitle: 'Vælg alle, der passer',
    singInTuneDetail: 'Hold tonen, mens du synger sange.',
    hitNotesDetail: 'Hør toner og intervaller tydeligere.',
    feelConfidentDetail: 'Stol på din stemme, og syng friere.',
  },
  level: {
    title: 'Hvor meget sangerfaring har du?',
    subtitle: 'Vælg det, der passer bedst, så finder vi de mest effektive øvelser til dig.',
    newbieTitle: 'Jeg er helt ny til at synge',
    newbieDetail: 'Jeg er lige begyndt.',
    risingStarTitle: 'Jeg har sunget et stykke tid',
    risingStarDetail: 'Jeg kender det grundlæggende og har lidt erfaring.',
    headlinerTitle: 'Jeg er en erfaren sanger',
    headlinerDetail: 'Jeg har sunget i årevis.',
    unsureTitle: 'Jeg er ikke sikker',
    unsureDetail: 'Tag en hurtig træning, og find ud af det!',
    startFirst: 'Start din første øvelse',
    updateNote: 'Vi har tilføjet nye øvelser! Fortæl os dit niveau, så bygger vi en ny plan med dem.',
  },
  reminder: {
    title: 'Daglig påmindelse',
    subtitle: 'Få notifikationer, så du hurtigere\nkommer videre.',
    setTime: 'Vælg tidspunkt',
  },
};
