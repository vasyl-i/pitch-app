import type { LocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: LocaleShape<typeof en> = {
  title: 'Tvá cesta',
  subtitle: 'Každá dovednost, kterou rozvíjíš, krok za krokem.',
  milestonesCount_one: '{{done}} z {{count}} milníku',
  milestonesCount_few: '{{done}} z {{count}} milníků',
  milestonesCount_many: '{{done}} z {{count}} milníku',
  milestonesCount_other: '{{done}} z {{count}} milníků',
  whereYouAre: 'Kde jsi',
  strongest: 'Nejsilnější: {{skill}} — {{band}}',
  growing: 'Roste: {{skill}} — {{band}}',
  autoProgress: 'Denní cvičení na Domů ho posouvá automaticky.',
  milestones: 'Milníky',
  current: 'Kde teď jsi',
  upcoming: 'Brzy',
  locked: 'Zatím zamčeno',
  replay: 'Znovu',
};

export const weakSpots: LocaleShape<typeof enWeakSpots> = {
  subtitle: 'Z tvého cvičení za poslední dva měsíce. Právě tady ti hlas nejčastěji ujíždí.',
  emptyTitle: 'Zatím málo dat',
  emptyBody: 'Trenér potřebuje ještě pár lekcí, aby slabé místo poznal poctivě. Cvič dál — doplní se samo.',
  drill: 'Procvič: {{title}}',
};
