import type { ManyLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: ManyLocaleShape<typeof en> = {
  section: 'Control del aire',
  sectionTagline: 'Crea el aire constante que sostiene cada nota.',
  title: '«Sss» larga',
  subtitle: 'Una respiración, lo más larga posible',
  rowDescription: 'Sisea con una respiración todo lo que puedas',
  best: 'Mejor: {{seconds}} s',
  intro: {
    heading: 'Una respiración, una «sss» larga',
    body: 'Respira hondo y suelta el aire en una «sssss» suave y constante, todo el tiempo que puedas. El cronómetro empieza con tu siseo y se detiene cuando termina.',
    goal: 'Unos 30 segundos es un buen resultado.',
    start: 'Empezar',
  },
  calibrating: 'Mantén silencio un momento…',
  waiting: 'Inspira y empieza tu «sss»',
  hissing: 'Mantenla constante',
  cantHear: 'Aún no te oímos. Acerca un poco el teléfono.',
  tooNoisy: 'Hay demasiado ruido para oír tu siseo. Busca un lugar más tranquilo e inténtalo de nuevo.',
  interrupted: 'En pausa un momento — retomando…',
  couldNotStart: 'No se pudo empezar a escuchar',
  seconds: '{{value}} s',
  result: {
    heading: 'Tu tiempo',
    newBest: '¡Nuevo récord!',
    bestSoFar: 'Tu mejor marca: {{seconds}} s',
    recent: 'Últimos intentos',
    tryAgain: 'Intentar de nuevo',
    done: 'Listo',
  },
};
