import type { ManyLocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: ManyLocaleShape<typeof en> = {
  title: 'Sua jornada',
  subtitle: 'Cada habilidade que você está desenvolvendo, um marco de cada vez.',
  milestonesCount_one: '{{done}} de {{count}} marco',
  milestonesCount_many: '{{done}} de {{count}} marcos',
  milestonesCount_other: '{{done}} de {{count}} marcos',
  whereYouAre: 'Onde você está',
  strongest: 'Mais forte: {{skill}} — {{band}}',
  growing: 'Crescendo: {{skill}} — {{band}}',
  autoProgress: 'Sua prática diária no Início faz isso avançar automaticamente.',
  milestones: 'Marcos',
  current: 'Onde você está agora',
  upcoming: 'A seguir',
  locked: 'Bloqueado por enquanto',
  replay: 'Repetir',
};

export const weakSpots: ManyLocaleShape<typeof enWeakSpots> = {
  subtitle: 'Com base nos seus últimos dois meses de prática. São os pontos específicos em que sua voz ainda escorrega.',
  emptyTitle: 'Ainda não há dados suficientes',
  emptyBody: 'Seu treinador precisa de mais algumas sessões para identificar um ponto fraco com precisão. Continue praticando — isso se preenche sozinho.',
  drill: 'Exercício: {{title}}',
};
