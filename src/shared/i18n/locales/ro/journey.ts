import type { FewLocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: FewLocaleShape<typeof en> = {
  title: 'Călătoria ta',
  subtitle: 'Fiecare abilitate pe care o construiești, pas cu pas.',
  milestonesCount_one: '{{done}} din {{count}} etapă',
  milestonesCount_few: '{{done}} din {{count}} etape',
  milestonesCount_other: '{{done}} din {{count}} de etape',
  whereYouAre: 'Unde ești',
  strongest: 'Cel mai bine: {{skill}} — {{band}}',
  growing: 'În progres: {{skill}} — {{band}}',
  autoProgress: 'Exersarea zilnică din Acasă te duce înainte automat.',
  milestones: 'Etape',
  current: 'Unde ești acum',
  upcoming: 'Urmează',
  locked: 'Blocat deocamdată',
  replay: 'Reia',
};

export const weakSpots: FewLocaleShape<typeof enWeakSpots> = {
  subtitle: 'Construit din ultimele două luni de exersare. Sunt lucrurile la care vocea ta greșește des.',
  emptyTitle: 'Încă nu sunt destule date',
  emptyBody: 'Antrenorul are nevoie de câteva sesiuni în plus ca să numească sincer un punct slab. Continuă să exersezi — se completează singur.',
  drill: 'Exercițiu: {{title}}',
};
