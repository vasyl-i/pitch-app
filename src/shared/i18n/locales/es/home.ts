import type { ManyLocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: ManyLocaleShape<typeof en> = {
  heading: 'A practicar 🎧️️',
  monitorBanner: {
    title: 'Mira tu voz en vivo',
    subtitle: 'Canta libremente y ve cada nota',
  },
  practice: 'Practicar',
  shine: {
    title: '¡Encuentra. Acierta. Brilla!',
    body: '¡Practica un poco cada día y notarás la diferencia!',
  },
  redo: {
    title: '¿Repetir el ejercicio?',
    message: 'Se borrarán tus resultados anteriores de este ejercicio.',
  },
  plan: {
    title: 'Plan de hoy',
    morePractice: 'Más práctica',
    preparing: 'Preparando la sesión de hoy…',
    complete: 'Práctica completada — gran trabajo hoy.',
    completeExplore: 'Práctica completada — gran trabajo. Vuelve mañana o explora libremente abajo.',
    continue: 'Continuar la práctica de hoy',
    start: 'Empezar la práctica de hoy',
  },
  status: {
    completed: 'Completado',
    inProgress: 'En curso',
    ready: 'Listo',
  },
  stats: {
    accuracy: 'Precisión',
    inARow: 'Racha',
    practiceTime: 'Tiempo de práctica',
  },
  progress: {
    title: 'Tu progreso',
  },
  exerciseDescription: {
    noteEcho: 'Escucha una nota y cántala de vuelta',
    pitchMemory: 'Escucha una nota y cántala 1 minuto después',
    singInterval: 'Escucha un intervalo y cántalo de vuelta',
    melodyEcho: 'Escucha una escala y cántala de vuelta',
    chordTones: 'Escucha las notas de un acorde',
    majorMinor: 'Escucha y distingue mayor de menor',
    oddOneOut: 'Encuentra la nota que no encaja',
    finishMelody: 'Escucha una melodía y canta la última nota',
    echoInterval: 'Escucha un intervalo y repítelo',
  },
  firstDay: {
    title: 'Tu primera práctica',
    subtitle: 'Termínala para crear tu plan semanal',
  },
};
