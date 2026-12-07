import type { ManyLocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: ManyLocaleShape<typeof en> = {
  heading: 'Facciamo pratica 🎧️️',
  monitorBanner: {
    title: 'Guarda la tua voce dal vivo',
    subtitle: 'Canta libero e osserva ogni nota',
  },
  practice: 'Pratica',
  shine: {
    title: 'Trova. Centra. Brilla!',
    body: 'Esercitati un po’ ogni giorno e vedi la differenza!',
  },
  redo: {
    title: 'Rifare l’esercizio?',
    message: 'Cancellerai i risultati precedenti di questo esercizio.',
  },
  plan: {
    title: 'Piano di oggi',
    morePractice: 'Altra pratica',
    preparing: 'Preparo la sessione di oggi…',
    complete: 'Pratica completata: ottimo lavoro oggi.',
    completeExplore: 'Pratica completata: ottimo lavoro. Torna domani o esplora liberamente qui sotto.',
    continue: 'Continua la pratica di oggi',
    start: 'Inizia la pratica di oggi',
  },
  status: {
    completed: 'Completato',
    inProgress: 'In corso',
    ready: 'Pronto',
  },
  stats: {
    accuracy: 'Precisione',
    inARow: 'Di fila',
    practiceTime: 'Tempo di pratica',
  },
  progress: {
    title: 'I tuoi progressi',
  },
  exerciseDescription: {
    noteEcho: 'Ascolta una nota e ripetila',
    pitchMemory: 'Ascolta una nota e ripetila dopo 1 minuto',
    singInterval: 'Ascolta un intervallo e ripetilo',
    melodyEcho: 'Ascolta una scala e ripetila',
    chordTones: 'Ascolta le note di un accordo',
    majorMinor: 'Ascolta e distingui maggiore e minore',
    oddOneOut: 'Trova la nota fuori posto',
    finishMelody: 'Ascolta una melodia e canta l’ultima nota',
    echoInterval: 'Ascolta un intervallo e fanne l’eco',
  },
  firstDay: {
    title: 'La tua prima pratica',
    subtitle: 'Completala per creare il piano settimanale',
  },
};
