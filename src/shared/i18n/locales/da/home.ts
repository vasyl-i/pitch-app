import type { SimpleLocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: SimpleLocaleShape<typeof en> = {
  heading: 'Lad os øve 🎧️️',
  monitorBanner: {
    title: 'Se din stemme live',
    subtitle: 'Syng frit, og følg hver tone',
  },
  practice: 'Øv',
  shine: {
    title: 'Find. Ram. Skin!',
    body: 'Øv lidt hver dag, og se forskellen!',
  },
  redo: {
    title: 'Gentag øvelsen?',
    message: 'Dine tidligere resultater for denne øvelse bliver slettet.',
  },
  plan: {
    title: 'Dagens plan',
    morePractice: 'Mere træning',
    preparing: 'Samler dagens træning…',
    complete: 'Træning gennemført — flot arbejde i dag.',
    completeExplore: 'Træning gennemført — flot. Kom igen i morgen, eller udforsk frit nedenfor.',
    continue: 'Fortsæt dagens træning',
    start: 'Start dagens træning',
  },
  status: {
    completed: 'Gennemført',
    inProgress: 'I gang',
    ready: 'Klar',
  },
  stats: {
    accuracy: 'Præcision',
    inARow: 'I træk',
    practiceTime: 'Træningstid',
  },
  progress: {
    title: 'Dine fremskridt',
  },
  exerciseDescription: {
    noteEcho: 'Hør en tone, og syng den tilbage',
    pitchMemory: 'Hør en tone, og syng den tilbage efter 1 minut',
    singInterval: 'Hør et interval, og syng det tilbage',
    melodyEcho: 'Hør en skala, og syng den tilbage',
    chordTones: 'Hør tonerne i en akkord',
    majorMinor: 'Lyt, og hør forskel på dur og mol',
    oddOneOut: 'Find den tone, der ikke passer ind',
    finishMelody: 'Hør en melodi, og syng den sidste tone',
    echoInterval: 'Hør et interval, og ekko det tilbage',
  },
  firstDay: {
    title: 'Din første træning',
    subtitle: 'Gennemfør den for at bygge din ugeplan',
  },
};
