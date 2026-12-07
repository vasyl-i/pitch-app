import type { SimpleLocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: SimpleLocaleShape<typeof en> = {
  welcome: {
    title: 'Sjung renare',
    subtitle: 'Träna örat. Träffa tonerna.\nSe riktiga framsteg.',
    cta: 'Kom igång',
  },
  rangeStart: {
    title: 'Vi tar reda på\nditt röstomfång',
    subtitle: 'Det hjälper oss att anpassa varje övning\noch skydda din röst.',
  },
  results: {
    title: 'Du hittade ditt omfång!',
    subtitle: 'Varje övning framöver anpassas efter din röst.',
    startOver: 'Börja om',
    save: 'Spara och fortsätt',
  },
  why: {
    title: 'Därför spelar omfånget roll',
    fitsTitle: 'Anpassar varje övning efter din röst',
    fitsBody: 'Melodier och övningar flyttas till det register som faktiskt är bekvämt för dig.',
    strainTitle: 'Skyddar dig från ansträngning',
    strainBody: 'Vi pressar dig aldrig mot toner som kan göra ont — bekvämt slår imponerande.',
    growsTitle: 'Växer med dig',
    growsBody: 'När ditt omfång växer märker vi det och erbjuder att uppdatera det — så du fortsätter öva vid gränsen för vad du klarar.',
  },
  goals: {
    title: 'Vad vill du\nförbättra?',
    subtitle: 'Välj alla som passar',
    singInTuneDetail: 'Hålla tonen när du sjunger låtar.',
    hitNotesDetail: 'Höra toner och intervall tydligare.',
    feelConfidentDetail: 'Lita på din röst och sjunga friare.',
  },
  level: {
    title: 'Hur mycket sångerfarenhet har du?',
    subtitle: 'Välj det som passar bäst, så förbereder vi de mest effektiva övningarna för dig.',
    newbieTitle: 'Jag är helt ny på att sjunga',
    newbieDetail: 'Jag har precis börjat.',
    risingStarTitle: 'Jag har sjungit ett tag',
    risingStarDetail: 'Jag kan grunderna och har lite erfarenhet.',
    headlinerTitle: 'Jag är en erfaren sångare',
    headlinerDetail: 'Jag har sjungit i många år.',
    unsureTitle: 'Jag är osäker',
    unsureDetail: 'Gör ett snabbt pass och ta reda på det!',
    startFirst: 'Starta din första övning',
    updateNote: 'Vi har lagt till nya övningar! Berätta din nivå så bygger vi en ny plan med dem.',
  },
  reminder: {
    title: 'Daglig påminnelse',
    subtitle: 'Få notiser som hjälper dig\nframåt.',
    setTime: 'Välj påminnelsetid',
  },
};
