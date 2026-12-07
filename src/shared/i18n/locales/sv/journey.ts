import type { SimpleLocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: SimpleLocaleShape<typeof en> = {
  title: 'Din resa',
  subtitle: 'Varje förmåga du bygger, ett delmål i taget.',
  milestonesCount_one: '{{done}} av {{count}} delmål',
  milestonesCount_other: '{{done}} av {{count}} delmål',
  whereYouAre: 'Där du är',
  strongest: 'Starkast: {{skill}} — {{band}}',
  growing: 'På väg upp: {{skill}} — {{band}}',
  autoProgress: 'Din dagliga övning på Hem för det här framåt automatiskt.',
  milestones: 'Delmål',
  current: 'Där du är nu',
  upcoming: 'Kommande',
  locked: 'Låst för tillfället',
  replay: 'Spela igen',
};

export const weakSpots: SimpleLocaleShape<typeof enWeakSpots> = {
  subtitle: 'Baserat på dina senaste två månaders övning. Det här är det som din röst ofta halkar på.',
  emptyTitle: 'Inte tillräckligt med data än',
  emptyBody: 'Din coach behöver några pass till för att kunna peka ut en svag punkt på riktigt. Fortsätt öva — det fylls på av sig självt.',
  drill: 'Övning: {{title}}',
};
