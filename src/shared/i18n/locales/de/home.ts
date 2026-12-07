import type { SimpleLocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: SimpleLocaleShape<typeof en> = {
  heading: 'Zeit zu üben 🎧️️',
  monitorBanner: {
    title: 'Sieh deine Stimme live',
    subtitle: 'Sing frei und sieh jeden Ton',
  },
  practice: 'Üben',
  shine: {
    title: 'Finden. Treffen. Strahlen!',
    body: 'Üb jeden Tag ein bisschen und sieh den Unterschied!',
  },
  redo: {
    title: 'Übung wiederholen?',
    message: 'Dadurch werden deine bisherigen Ergebnisse dieser Übung gelöscht.',
  },
  plan: {
    title: 'Heutiger Plan',
    morePractice: 'Mehr üben',
    preparing: 'Dein Training wird zusammengestellt …',
    complete: 'Training geschafft – tolle Arbeit heute.',
    completeExplore: 'Training geschafft – tolle Arbeit. Komm morgen wieder oder stöber unten frei herum.',
    continue: 'Heutiges Training fortsetzen',
    start: 'Heutiges Training starten',
  },
  status: {
    completed: 'Erledigt',
    inProgress: 'Läuft',
    ready: 'Bereit',
  },
  stats: {
    accuracy: 'Genauigkeit',
    inARow: 'In Folge',
    practiceTime: 'Übungszeit',
  },
  progress: {
    title: 'Dein Fortschritt',
  },
  exerciseDescription: {
    noteEcho: 'Hör einen Ton und sing ihn nach',
    pitchMemory: 'Hör einen Ton und sing ihn nach 1 Minute nach',
    singInterval: 'Hör ein Intervall und sing es nach',
    melodyEcho: 'Hör eine Tonleiter und sing sie nach',
    chordTones: 'Hör die Töne eines Akkords',
    majorMinor: 'Hör zu und unterscheide Dur und Moll',
    oddOneOut: 'Finde den Ton, der nicht passt',
    finishMelody: 'Hör eine Melodie und sing den letzten Ton',
    echoInterval: 'Hör ein Intervall und sing es nach',
  },
  firstDay: {
    title: 'Dein erstes Training',
    subtitle: 'Schließ es ab, um deinen Wochenplan zu erstellen',
  },
};
