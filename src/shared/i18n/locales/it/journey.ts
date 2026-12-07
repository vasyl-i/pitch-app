import type { ManyLocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: ManyLocaleShape<typeof en> = {
  title: 'Il tuo percorso',
  subtitle: 'Ogni abilità che stai costruendo, un traguardo alla volta.',
  milestonesCount_one: '{{done}} di {{count}} traguardo',
  milestonesCount_many: '{{done}} di {{count}} traguardi',
  milestonesCount_other: '{{done}} di {{count}} traguardi',
  whereYouAre: 'A che punto sei',
  strongest: 'Punto forte: {{skill}} — {{band}}',
  growing: 'In crescita: {{skill}} — {{band}}',
  autoProgress: 'La pratica quotidiana nella Home lo fa avanzare da sola.',
  milestones: 'Traguardi',
  current: 'Dove sei ora',
  upcoming: 'In arrivo',
  locked: 'Bloccato per ora',
  replay: 'Rifai',
};

export const weakSpots: ManyLocaleShape<typeof enWeakSpots> = {
  subtitle: 'Basato sugli ultimi due mesi di pratica. Sono i punti precisi in cui la tua voce scivola più spesso.',
  emptyTitle: 'Dati ancora insufficienti',
  emptyBody: 'Il coach ha bisogno di qualche sessione in più per indicare un punto debole con onestà. Continua a esercitarti: si riempie da solo.',
  drill: 'Esercizio: {{title}}',
};
