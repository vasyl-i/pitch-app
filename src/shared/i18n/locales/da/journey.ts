import type { SimpleLocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: SimpleLocaleShape<typeof en> = {
  title: 'Din rejse',
  subtitle: 'Hver evne, du opbygger, ét delmål ad gangen.',
  milestonesCount_one: '{{done}} af {{count}} delmål',
  milestonesCount_other: '{{done}} af {{count}} delmål',
  whereYouAre: 'Hvor du er',
  strongest: 'Stærkest: {{skill}} — {{band}}',
  growing: 'Under udvikling: {{skill}} — {{band}}',
  autoProgress: 'Din daglige træning på Hjem flytter det automatisk fremad.',
  milestones: 'Delmål',
  current: 'Hvor du er nu',
  upcoming: 'På vej',
  locked: 'Låst for nu',
  replay: 'Afspil igen',
};

export const weakSpots: SimpleLocaleShape<typeof enWeakSpots> = {
  subtitle: 'Bygget på de seneste to måneders træning. Det er de ting, din stemme bliver ved med at snuble over.',
  emptyTitle: 'Ikke nok data endnu',
  emptyBody: 'Din coach har brug for et par sessioner mere, før den ærligt kan pege på en svag side. Bliv ved med at øve — det udfyldes af sig selv.',
  drill: 'Øvelse: {{title}}',
};
