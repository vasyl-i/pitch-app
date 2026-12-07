import type { ManyLocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: ManyLocaleShape<typeof en> = {
  reminders: [
    { title: 'Sem tempo para uma prática completa?', body: 'Cinco minutos bastam para cuidar da sua voz hoje.' },
    { title: 'Você consegue ouvir a diferença? 👂', body: 'Volte para o treino de afinação de hoje e veja como está.' },
    { title: 'Uma nota mais perto 🎵', body: 'Melhore sua afinação, uma pequena prática de cada vez.' },
    { title: 'Sua academia vocal está esperando 🎤', body: 'Pronto para um treino rápido? A próxima nota espera por você.' },
    { title: 'Sua voz cresce com a prática. 🎶', body: 'Um treino pequeno. Um passo importante.' },
    { title: 'Vamos fazer essas notas serem suas.', body: 'Cinco minutos. Uma pequena vitória.' },
    { title: 'Seu próximo avanço começa com uma nota.', body: 'Mantenha o ouvido curioso. 👂' },
    { title: 'Pronto para encontrar a sua afinação?', body: 'Sua voz merece cinco minutos hoje.' },
  ],
  catchUp: [
    { title: 'Um pouco de música antes de o dia acabar 🌙', body: 'Tire cinco minutos para você e sua voz.' },
    { title: 'Cada volta conta 🩵', body: 'Perdeu um dia? Tudo bem. Continue de onde parou.' },
  ],
  screen: {
    title: 'Tudo em dia',
    body: 'Nada de novo por enquanto. Os lembretes de prática e as novidades aparecem aqui.',
  },
  channel: {
    name: 'Lembretes de prática',
    description: 'Lembretes diários de prática',
  },
};
