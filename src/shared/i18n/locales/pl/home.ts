import type { LocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: LocaleShape<typeof en> = {
  heading: 'Ćwiczymy 🎧️️',
  monitorBanner: {
    title: 'Zobacz swój głos na żywo',
    subtitle: 'Śpiewaj swobodnie i śledź każdą nutę',
  },
  practice: 'Praktyka',
  shine: {
    title: 'Znajdź. Trafiaj. Błyszcz!',
    body: 'Ćwicz trochę codziennie i zobacz różnicę!',
  },
  redo: {
    title: 'Powtórzyć ćwiczenie?',
    message: 'Poprzednie wyniki tego ćwiczenia zostaną wyczyszczone.',
  },
  plan: {
    title: 'Plan na dziś',
    morePractice: 'Więcej ćwiczeń',
    preparing: 'Układamy dzisiejszą sesję…',
    complete: 'Praktyka zakończona — świetna robota.',
    completeExplore: 'Praktyka zakończona — świetna robota. Wróć jutro albo poćwicz swobodnie poniżej.',
    continue: 'Kontynuuj dzisiejszą praktykę',
    start: 'Zacznij dzisiejszą praktykę',
  },
  status: {
    completed: 'Ukończone',
    inProgress: 'W trakcie',
    ready: 'Gotowe',
  },
  stats: {
    accuracy: 'Celność',
    inARow: 'Z rzędu',
    practiceTime: 'Czas praktyki',
  },
  progress: {
    title: 'Twoje postępy',
  },
  exerciseDescription: {
    noteEcho: 'Usłysz dźwięk i zaśpiewaj go',
    pitchMemory: 'Usłysz dźwięk i zaśpiewaj go po minucie',
    singInterval: 'Usłysz interwał i zaśpiewaj go',
    melodyEcho: 'Usłysz skalę i zaśpiewaj ją',
    chordTones: 'Usłysz dźwięki akordu',
    majorMinor: 'Posłuchaj i rozpoznaj dur i moll',
    oddOneOut: 'Znajdź dźwięk, który nie pasuje',
    finishMelody: 'Usłysz melodię i zaśpiewaj ostatnią nutę',
    echoInterval: 'Usłysz interwał i powtórz go',
  },
  firstDay: {
    title: 'Twoja pierwsza praktyka',
    subtitle: 'Ukończ ją, by ułożyć plan na tydzień',
  },
};
