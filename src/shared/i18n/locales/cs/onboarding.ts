import type { LocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: LocaleShape<typeof en> = {
  welcome: {
    title: 'Zlepši svou intonaci',
    subtitle: 'Trénuj sluch. Trefuj tóny přesně.\nUvidíš skutečný pokrok.',
    cta: 'Začít',
  },
  rangeStart: {
    title: 'Zjistíme tvůj\nhlasový rozsah',
    subtitle: 'Pomůže nám přizpůsobit každé cvičení\na chránit tvůj hlas.',
  },
  results: {
    title: 'Máš svůj rozsah!',
    subtitle: 'Každé cvičení teď sedne tvému hlasu.',
    startOver: 'Začít znovu',
    save: 'Uložit a pokračovat',
  },
  why: {
    title: 'Proč je rozsah důležitý',
    fitsTitle: 'Cvičení šitá na tvůj hlas',
    fitsBody: 'Melodie a cvičení se posunou do polohy, která ti opravdu vyhovuje.',
    strainTitle: 'Žádné namáhání',
    strainBody: 'Nikdy tě nepošleme k tónům, které by mohly ublížit — pohodlí je lepší než ohromení.',
    growsTitle: 'Roste s tebou',
    growsBody: 'Až se rozsah zlepší, všimneme si a nabídneme aktualizaci — budeš cvičit na hranici svých možností.',
  },
  goals: {
    title: 'Co chceš\nzlepšit?',
    subtitle: 'Vyber vše, co sedí',
    singInTuneDetail: 'Zpívej písně čistě.',
    hitNotesDetail: 'Slyš tóny a intervaly jasněji.',
    feelConfidentDetail: 'Důvěřuj hlasu a zpívej volněji.',
  },
  level: {
    title: 'Kolik máš zkušeností se zpěvem?',
    subtitle: 'Vyber, co tě vystihuje nejlíp, a připravíme ti nejúčinnější cvičení.',
    newbieTitle: 'Se zpěvem teprve začínám',
    newbieDetail: 'Právě začínám.',
    risingStarTitle: 'Zpívám už nějakou dobu',
    risingStarDetail: 'Znám základy a mám zkušenosti.',
    headlinerTitle: 'Mám bohaté zkušenosti',
    headlinerDetail: 'Zpívám už roky.',
    unsureTitle: 'Nevím',
    unsureDetail: 'Projdi rychlý trénink a zjistíš to!',
    startFirst: 'Začít první cvičení',
    updateNote: 'Přidali jsme nová cvičení! Řekni nám svou úroveň a sestavíme ti s nimi nový plán.',
  },
  reminder: {
    title: 'Denní připomínka',
    subtitle: 'Zapni upozornění a zrychli\npokrok.',
    setTime: 'Nastavit čas připomínky',
  },
};
