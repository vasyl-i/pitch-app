import type { SimpleLocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: SimpleLocaleShape<typeof en> = {
  title: 'Reisen din',
  subtitle: 'Hver ferdighet du bygger, ett delmål om gangen.',
  milestonesCount_one: '{{done}} av {{count}} delmål',
  milestonesCount_other: '{{done}} av {{count}} delmål',
  whereYouAre: 'Der du er',
  strongest: 'Sterkest: {{skill}} — {{band}}',
  growing: 'Vokser: {{skill}} — {{band}}',
  autoProgress: 'Den daglige øvingen på Hjem flytter dette fremover automatisk.',
  milestones: 'Delmål',
  current: 'Der du er nå',
  upcoming: 'Kommer',
  locked: 'Låst for nå',
  replay: 'Spill igjen',
};

export const weakSpots: SimpleLocaleShape<typeof enWeakSpots> = {
  subtitle: 'Bygget på de siste to månedenes øving. Dette er det stemmen din stadig sklir på.',
  emptyTitle: 'Ikke nok data ennå',
  emptyBody: 'Coachen trenger noen flere økter før den kan peke ut et svakt punkt ærlig. Fortsett å øve — dette fylles ut av seg selv.',
  drill: 'Øvelse: {{title}}',
};
