import type { ManyLocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: ManyLocaleShape<typeof en> = {
  heading: 'On s’entraîne ? 🎧️️',
  monitorBanner: {
    title: 'Vois ta voix en direct',
    subtitle: 'Chante librement et regarde chaque note',
  },
  practice: 'Entraînement',
  shine: {
    title: 'Trouve. Touche. Brille !',
    body: 'Un peu chaque jour, et tu verras la différence !',
  },
  redo: {
    title: 'Refaire l’exercice ?',
    message: 'Tes résultats précédents pour cet exercice seront effacés.',
  },
  plan: {
    title: 'Programme du jour',
    morePractice: 'S’entraîner plus',
    preparing: 'Préparation de ta séance…',
    complete: 'Séance terminée — beau travail aujourd’hui.',
    completeExplore: 'Séance terminée — beau travail. Reviens demain, ou explore librement ci-dessous.',
    continue: 'Continuer la séance du jour',
    start: 'Commencer la séance du jour',
  },
  status: {
    completed: 'Terminé',
    inProgress: 'En cours',
    ready: 'Prêt',
  },
  stats: {
    accuracy: 'Justesse',
    inARow: 'D’affilée',
    practiceTime: 'Temps d’entraînement',
  },
  progress: {
    title: 'Ta progression',
  },
  exerciseDescription: {
    noteEcho: 'Écoute une note et chante-la',
    pitchMemory: 'Écoute une note et chante-la dans 1 minute',
    singInterval: 'Écoute un intervalle et chante-le',
    melodyEcho: 'Écoute une gamme et chante-la',
    chordTones: 'Écoute les notes d’un accord',
    majorMinor: 'Écoute et distingue majeur et mineur',
    oddOneOut: 'Trouve la note qui détonne',
    finishMelody: 'Écoute une mélodie et chante la dernière note',
    echoInterval: 'Écoute un intervalle et répète-le',
  },
  firstDay: {
    title: 'Ta première séance',
    subtitle: 'Termine-la pour créer ton plan de la semaine',
  },
};
