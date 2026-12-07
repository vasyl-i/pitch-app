import type { ManyLocaleShape } from '../../types';
import type { staff as en, pitch as enPitch } from '../en/staff';

export const staff: ManyLocaleShape<typeof en> = {
  keyChange: {
    higher: 'Un semitono más alto',
    lower: 'Un semitono más bajo',
    newKey: 'Una tonalidad nueva',
  },
  prompt: {
    nowIn: 'Ahora en {{key}}',
    listenFirst: '{{change}} — escucha primero',
    listen: 'Escucha el ejemplo',
    follow: 'Sigue las notas',
    accompanied: 'Canta con el acompañamiento',
    match: 'Acierta cada nota lo mejor que puedas',
    matchHeadphones: 'Acierta cada nota — con auriculares la puntuación es más fiable',
    yourTurn: 'Tu turno',
    looping: 'En bucle — cántalo otra vez',
    solo: 'Canta sin la guía',
  },
  header: {
    todaysPractice: 'Práctica de hoy',
    forRange: '{{shift}} para tu registro',
    wholeSong: 'Canción completa',
  },
  /** under the live pitch dot when the voice is off the note */
  tip: {
    higher: 'Un poco más alto',
    lower: 'Un poco más bajo',
  },
  /** the exercise's info screen, before it starts */
  intro: {
    listen: 'Escucha el ejemplo',
    stopListening: 'Parar',
  },
  /** before singing along, when no headphones are connected */
  headphones: {
    title: 'Ponte los auriculares',
    body: 'Sin auriculares, el micrófono podría captar la música en lugar de tu voz. ¡Así nos aseguramos de oírte!',
    go: 'Vamos',
  },
  /** the result as an Instagram-story image */
  share: {
    title: 'Comparte tu resultado',
    action: 'Compartir',
    /** the system share sheet, for every other app */
    more: 'Más',
    stability: 'Estabilidad',
    notes: 'Notas afinadas',
    notesValue: '{{sung}} de {{total}}',
    percent: '{{value}}%',
    tagline: 'Entrenando mi voz, nota a nota',
  },
  /** the gear in the header and the sheet it opens */
  settings: 'Ajustes',
  /** right of the progress bar: how close the note being sung is, 100% on pitch */
  liveAccuracy: '{{value}}%',
  restart: 'Reiniciar',
  skipPreview: 'Omitir',
  /** on the piano roll: a greyed-out note only to listen to, before the next key */
  previewNote: 'Vista previa',
  /** on the piano roll, over the note sounding in the listen step */
  listenNote: 'Escucha',
  howTo: {
    sovt: 'Mantén el sonido pequeño y fácil. Es un calentamiento, no una actuación.',
    warmup: 'Canta cada nota con el sonido indicado, a un volumen cómodo. Pasa de una nota a otra con suavidad.',
    sustain: 'Respira bajo y mantén cada nota firme, como una línea recta.',
    melody: 'Canta las palabras o el sonido que muestran las notas. Sigue el ritmo y respira entre frases.',
    cooldown: 'Canta suave y deja que la voz se relaje al bajar.',
    modes: 'Canta con el sonido indicado en las notas y escucha las notas que dan color al modo.',
    scales: 'Canta con el sonido indicado en las notas. Toma despacio los pasos poco habituales hasta que te resulten familiares.',
    jazz: 'Canta con el sonido indicado en las notas. Oye cada nota del acorde en tu mente antes de cantarla.',
    intervals: 'Oye la segunda nota en tu mente antes de dejar la primera y aterriza en ella sin deslizar.',
    chromatic: 'Mantén cada semitono pequeño y exacto. Canta con el sonido indicado en las notas.',
    agility: 'Mantén la voz ligera y ágil. Empieza más lento si las notas se mezclan y luego sube la velocidad.',
    belt: 'Apoya el sonido en las costillas y mantén la garganta suelta. Para si notas tensión.',
    harmony: 'Mantén tu línea y sigue escuchándote mientras la otra voz se mueve.',
  },
  /** header toggle: a light haptic tap on every beat */
  metronome: 'Metrónomo',
  noInputTitle: 'No oímos ningún canto.',
  noInputBody: 'Revisa el micrófono e inténtalo: primero oirás la melodía y luego la cantas.',
  singAgain: 'Cantar otra vez',
  singItAgain: 'Cántalo otra vez',
  /** results card between rounds of a scale or arpeggio: on to the next key */
  nextRound: 'Siguiente ronda',
  couldNotStart: 'No se pudo empezar',
  transition: {
    title: '¡Ahora te toca a ti!',
    firstNote: 'Esta es tu primera nota — empieza desde ella.',
    singAlong: 'Canta con la melodía.',
  },
  summary: {
    listen: 'Escuchar mi toma',
    stopListening: 'Parar',
    title: 'Puntuación de la frase',
    yourScore: 'Tu puntuación',
    share: 'Compartir resultado',
    metaDeviation: '{{cents}}¢ de desviación media',
    metaRhythm: '{{rhythm}}% de ritmo',
    comparisonTitle: 'Con guía y sin guía',
    comparisonWell: 'Esta vez te defendiste bien solo: con Premium ves el desglose completo de precisión, estabilidad y ritmo.',
    comparisonSlipped: 'Premium muestra exactamente dónde te llevaba la guía: precisión, estabilidad y ritmo, lado a lado.',
    unlockComparison: 'Desbloquear comparación →',
  },
  level: {
    newbie: 'Principiante',
    newbieLine: 'Parece que estás empezando',
    risingStar: 'Estrella en ascenso',
    risingStarLine: 'Parece que tienes algo de experiencia',
    headliner: 'Estrella principal',
    headlinerLine: 'Parece que llevas años cantando',
    save: 'Guardar mi nivel',
  },
};

export const pitch: ManyLocaleShape<typeof enPitch> = {
  flat: 'bajo',
  sharp: 'alto',
  inTune: 'afinado',
  confidence: 'Confianza',
  hz: '{{value}} Hz',
  hzLower: '{{value}} hz',
};
