import type { SimpleLocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: SimpleLocaleShape<typeof en> = {
  title: 'Jouw reis',
  subtitle: 'Elke vaardigheid die je opbouwt, mijlpaal voor mijlpaal.',
  milestonesCount_one: '{{done}} van {{count}} mijlpaal',
  milestonesCount_other: '{{done}} van {{count}} mijlpalen',
  whereYouAre: 'Waar je staat',
  strongest: 'Sterkst: {{skill}} — {{band}}',
  growing: 'In groei: {{skill}} — {{band}}',
  autoProgress: 'Je dagelijkse oefening op Home brengt dit vanzelf vooruit.',
  milestones: 'Mijlpalen',
  current: 'Waar je nu staat',
  upcoming: 'Straks',
  locked: 'Nog vergrendeld',
  replay: 'Opnieuw',
};

export const weakSpots: SimpleLocaleShape<typeof enWeakSpots> = {
  subtitle: 'Gebaseerd op je laatste twee maanden oefenen. Hier gaat je stem steeds de mist in.',
  emptyTitle: 'Nog te weinig gegevens',
  emptyBody: 'Je coach heeft nog een paar sessies nodig om eerlijk een zwak punt te noemen. Blijf oefenen — dit vult zich vanzelf.',
  drill: 'Oefening: {{title}}',
};
