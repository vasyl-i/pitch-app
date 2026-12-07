import type { LocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: LocaleShape<typeof en> = {
  welcome: {
    title: 'Popraw swoją intonację',
    subtitle: 'Trenuj słuch. Trafiaj w nuty.\nZobacz prawdziwe postępy.',
    cta: 'Zaczynamy',
  },
  rangeStart: {
    title: 'Odkryjmy skalę\nTwojego głosu',
    subtitle: 'Dzięki temu dopasujemy każde ćwiczenie\ni ochronimy Twój głos.',
  },
  results: {
    title: 'Skala znaleziona!',
    subtitle: 'Każde ćwiczenie będzie dopasowane do Twojego głosu.',
    startOver: 'Od nowa',
    save: 'Zapisz i dalej',
  },
  why: {
    title: 'Dlaczego skala ma znaczenie',
    fitsTitle: 'Dopasowuje ćwiczenia do głosu',
    fitsBody: 'Melodie i ćwiczenia przesuwają się do rejestru, który naprawdę jest dla Ciebie wygodny.',
    strainTitle: 'Chroni przed nadwyrężeniem',
    strainBody: 'Nigdy nie pchamy Cię ku nutom, które mogą zaszkodzić — wygoda ważniejsza niż efekt.',
    growsTitle: 'Rośnie razem z Tobą',
    growsBody: 'Gdy skala się poszerzy, zauważymy to i zaproponujemy aktualizację — będziesz ćwiczyć na granicy swoich możliwości.',
  },
  goals: {
    title: 'Co chcesz\npoprawić?',
    subtitle: 'Wybierz wszystko, co pasuje',
    singInTuneDetail: 'Trzymaj intonację w piosenkach.',
    hitNotesDetail: 'Wyraźniej słysz dźwięki i interwały.',
    feelConfidentDetail: 'Zaufaj swojemu głosowi i śpiewaj swobodniej.',
  },
  level: {
    title: 'Jakie masz doświadczenie w śpiewie?',
    subtitle: 'Wybierz opcję, która najlepiej Cię opisuje, a przygotujemy najskuteczniejsze ćwiczenia.',
    newbieTitle: 'Dopiero zaczynam śpiewać',
    newbieDetail: 'Jestem na samym początku.',
    risingStarTitle: 'Śpiewam od jakiegoś czasu',
    risingStarDetail: 'Znam podstawy i mam trochę doświadczenia.',
    headlinerTitle: 'Mam duże doświadczenie w śpiewie',
    headlinerDetail: 'Śpiewam od lat.',
    unsureTitle: 'Nie wiem',
    unsureDetail: 'Zrób krótki trening i sprawdź!',
    startFirst: 'Zacznij pierwsze ćwiczenie',
    updateNote: 'Dodaliśmy nowe ćwiczenia! Podaj swój poziom, a ułożymy nowy plan z ich udziałem.',
  },
  reminder: {
    title: 'Codzienne przypomnienie',
    subtitle: 'Włącz powiadomienia, by szybciej\nrobić postępy.',
    setTime: 'Ustaw godzinę przypomnienia',
  },
};
