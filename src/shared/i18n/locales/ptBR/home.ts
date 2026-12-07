import type { ManyLocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: ManyLocaleShape<typeof en> = {
  heading: 'Hora de praticar 🎧️️',
  monitorBanner: {
    title: 'Veja sua voz ao vivo',
    subtitle: 'Cante à vontade e veja cada nota',
  },
  practice: 'Praticar',
  shine: {
    title: 'Encontre. Acerte. Brilhe!',
    body: 'Pratique um pouco todo dia e veja a diferença!',
  },
  redo: {
    title: 'Refazer o exercício?',
    message: 'Isso apaga os resultados anteriores deste exercício.',
  },
  plan: {
    title: 'Plano de hoje',
    morePractice: 'Mais prática',
    preparing: 'Preparando a sessão de hoje…',
    complete: 'Prática concluída — ótimo trabalho hoje.',
    completeExplore: 'Prática concluída — ótimo trabalho. Volte amanhã ou explore à vontade abaixo.',
    continue: 'Continuar a prática de hoje',
    start: 'Começar a prática de hoje',
  },
  status: {
    completed: 'Concluído',
    inProgress: 'Em andamento',
    ready: 'Pronto',
  },
  stats: {
    accuracy: 'Precisão',
    inARow: 'Seguidos',
    practiceTime: 'Tempo de prática',
  },
  progress: {
    title: 'Seu progresso',
  },
  exerciseDescription: {
    noteEcho: 'Ouça uma nota e repita',
    pitchMemory: 'Ouça uma nota e repita depois de 1 minuto',
    singInterval: 'Ouça um intervalo e repita',
    melodyEcho: 'Ouça uma escala e repita',
    chordTones: 'Ouça as notas do acorde',
    majorMinor: 'Ouça e distinga maior de menor',
    oddOneOut: 'Encontre a nota que não pertence',
    finishMelody: 'Ouça uma melodia e cante a última nota',
    echoInterval: 'Ouça um intervalo e repita',
  },
  firstDay: {
    title: 'Sua primeira prática',
    subtitle: 'Termine para criar seu plano semanal',
  },
};
