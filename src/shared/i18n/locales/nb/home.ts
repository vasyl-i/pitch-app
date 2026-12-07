import type { SimpleLocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: SimpleLocaleShape<typeof en> = {
  heading: 'La oss øve 🎧️️',
  monitorBanner: {
    title: 'Se stemmen din live',
    subtitle: 'Syng fritt og se hver tone',
  },
  practice: 'Øv',
  shine: {
    title: 'Finn. Treff. Skin!',
    body: 'Øv litt hver dag og se forskjellen!',
  },
  redo: {
    title: 'Ta øvelsen om igjen?',
    message: 'Dette sletter de tidligere resultatene dine for denne øvelsen.',
  },
  plan: {
    title: 'Dagens plan',
    morePractice: 'Mer øving',
    preparing: 'Setter sammen dagens økt…',
    complete: 'Øvingen er ferdig — flott jobba i dag.',
    completeExplore: 'Øvingen er ferdig — flott jobba. Kom tilbake i morgen, eller utforsk fritt under.',
    continue: 'Fortsett dagens øving',
    start: 'Start dagens øving',
  },
  status: {
    completed: 'Fullført',
    inProgress: 'Pågår',
    ready: 'Klar',
  },
  stats: {
    accuracy: 'Treff',
    inARow: 'På rad',
    practiceTime: 'Øvingstid',
  },
  progress: {
    title: 'Fremgangen din',
  },
  exerciseDescription: {
    noteEcho: 'Hør en tone og syng den tilbake',
    pitchMemory: 'Hør en tone og syng den tilbake etter 1 minutt',
    singInterval: 'Hør et intervall og syng det tilbake',
    melodyEcho: 'Hør en skala og syng den tilbake',
    chordTones: 'Hør tonene i akkorden',
    majorMinor: 'Lytt og avgjør om det er dur eller moll',
    oddOneOut: 'Finn tonen som ikke hører hjemme',
    finishMelody: 'Hør en melodi og syng siste tone',
    echoInterval: 'Hør et intervall og ekko det tilbake',
  },
  firstDay: {
    title: 'Første øving',
    subtitle: 'Fullfør den for å bygge ukeplanen',
  },
};
