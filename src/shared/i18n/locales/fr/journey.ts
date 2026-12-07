import type { ManyLocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: ManyLocaleShape<typeof en> = {
  title: 'Ton parcours',
  subtitle: 'Chaque capacité que tu développes, étape après étape.',
  milestonesCount_one: '{{done}} sur {{count}} étape',
  milestonesCount_many: '{{done}} sur {{count}} d’étapes',
  milestonesCount_other: '{{done}} sur {{count}} étapes',
  whereYouAre: 'Où tu en es',
  strongest: 'Point fort : {{skill}} — {{band}}',
  growing: 'En progrès : {{skill}} — {{band}}',
  autoProgress: 'Ton entraînement quotidien sur l’accueil le fait avancer automatiquement.',
  milestones: 'Étapes',
  current: 'Où tu en es maintenant',
  upcoming: 'À venir',
  locked: 'Verrouillé pour l’instant',
  replay: 'Rejouer',
};

export const weakSpots: ManyLocaleShape<typeof enWeakSpots> = {
  subtitle: 'Basé sur tes deux derniers mois d’entraînement. Voilà ce sur quoi ta voix dérape encore.',
  emptyTitle: 'Pas encore assez de données',
  emptyBody: 'Ton coach a besoin de quelques séances de plus pour cerner honnêtement un point faible. Continue, ça se remplit tout seul.',
  drill: 'Exercice : {{title}}',
};
