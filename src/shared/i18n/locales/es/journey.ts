import type { ManyLocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: ManyLocaleShape<typeof en> = {
  title: 'Tu camino',
  subtitle: 'Cada habilidad que desarrollas, un hito a la vez.',
  milestonesCount_one: '{{done}} de {{count}} hito',
  milestonesCount_many: '{{done}} de {{count}} hitos',
  milestonesCount_other: '{{done}} de {{count}} hitos',
  whereYouAre: 'Dónde estás',
  strongest: 'Lo más fuerte: {{skill}} — {{band}}',
  growing: 'En crecimiento: {{skill}} — {{band}}',
  autoProgress: 'Tu práctica diaria en Inicio lo hace avanzar automáticamente.',
  milestones: 'Hitos',
  current: 'Dónde estás ahora',
  upcoming: 'Próximamente',
  locked: 'Bloqueado por ahora',
  replay: 'Repetir',
};

export const weakSpots: ManyLocaleShape<typeof enWeakSpots> = {
  subtitle: 'Basado en tus últimos dos meses de práctica. Son las cosas concretas en las que tu voz sigue fallando.',
  emptyTitle: 'Aún no hay suficientes datos',
  emptyBody: 'Tu coach necesita algunas sesiones más para señalar un punto débil con honestidad. Sigue practicando — esto se completa solo.',
  drill: 'Ejercicio: {{title}}',
};
