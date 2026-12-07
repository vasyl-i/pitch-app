import type { SimpleLocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: SimpleLocaleShape<typeof en> = {
  heading: 'Dags att öva 🎧️️',
  monitorBanner: {
    title: 'Se din röst live',
    subtitle: 'Sjung fritt och följ varje ton',
  },
  practice: 'Övning',
  shine: {
    title: 'Hitta. Träffa. Skina!',
    body: 'Öva lite varje dag och se skillnaden!',
  },
  redo: {
    title: 'Göra om övningen?',
    message: 'Dina tidigare resultat för den här övningen rensas.',
  },
  plan: {
    title: 'Dagens plan',
    morePractice: 'Mer övning',
    preparing: 'Sätter ihop dagens pass…',
    complete: 'Övningen är klar — bra jobbat idag.',
    completeExplore: 'Övningen är klar — bra jobbat. Kom tillbaka imorgon eller utforska fritt nedan.',
    continue: 'Fortsätt dagens övning',
    start: 'Starta dagens övning',
  },
  status: {
    completed: 'Klar',
    inProgress: 'Pågår',
    ready: 'Redo',
  },
  stats: {
    accuracy: 'Träffsäkerhet',
    inARow: 'I rad',
    practiceTime: 'Övningstid',
  },
  progress: {
    title: 'Dina framsteg',
  },
  exerciseDescription: {
    noteEcho: 'Lyssna på en ton och sjung tillbaka den',
    pitchMemory: 'Lyssna på en ton och sjung tillbaka den på 1 minut',
    singInterval: 'Lyssna på ett intervall och sjung tillbaka det',
    melodyEcho: 'Lyssna på en skala och sjung tillbaka den',
    chordTones: 'Lyssna på ackordets toner',
    majorMinor: 'Lyssna och hör skillnad på dur och moll',
    oddOneOut: 'Hitta tonen som inte hör hemma',
    finishMelody: 'Lyssna på en melodi och sjung sista tonen',
    echoInterval: 'Lyssna på ett intervall och eka tillbaka det',
  },
  firstDay: {
    title: 'Din första övning',
    subtitle: 'Gör klart den för att bygga din veckoplan',
  },
};
