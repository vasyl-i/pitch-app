import type { ManyLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: ManyLocaleShape<typeof en> = {
  subtitle: 'Pratique qualquer exercício no seu ritmo.',
  best: 'melhor {{score}}',
  speedA11y: 'Velocidade {{bpm}} batidas por minuto',
  bpm: '{{bpm}} bpm',
  speedCaption: 'Velocidade, bpm',
  keysA11y: 'Tons {{direction}}',
  lowToHigh: 'Do grave ao agudo',
  wholeSong: 'Música inteira',
  wholeSongA11y: 'Cantar a música inteira',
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
    addedBody: 'Só por hoje — seu plano continua o mesmo.',
    alreadyAdded: 'Já está na prática de hoje',
  },
};
