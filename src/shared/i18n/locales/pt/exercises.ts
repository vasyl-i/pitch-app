import type { PtLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: PtLocaleShape<typeof en> = {
  subtitle: 'Pratique qualquer exercício ao seu ritmo.',
  best: 'melhor {{score}}',
  speedA11y: 'Velocidade {{bpm}} batidas por minuto',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Velocidade, bpm',
  keysA11y: 'Tonalidades {{direction}}',
  lowToHigh: 'Do grave ao agudo',
  wholeSong: 'Canção inteira',
  wholeSongA11y: 'Cantar a canção inteira',
  highToLow: 'Do agudo ao grave',
  premium: {
    subtitle: 'Tenha acesso ilimitado aos exercícios',
    unlock: 'Desbloquear',
  },
  menu: {
    label: 'Mais opções',
    addToToday: 'Adicionar à prática de hoje',
    about: 'Sobre o exercício',
    added: 'Adicionado à prática de hoje',
    addedBody: 'Só por hoje — o seu plano mantém-se.',
    alreadyAdded: 'Já está na prática de hoje',
  },
};
