import type { LocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: LocaleShape<typeof en> = {
  title: 'Twoja droga',
  subtitle: 'Każda umiejętność, którą budujesz, krok po kroku.',
  milestonesCount_one: '{{done}} z {{count}} kamienia milowego',
  milestonesCount_few: '{{done}} z {{count}} kamieni milowych',
  milestonesCount_many: '{{done}} z {{count}} kamieni milowych',
  milestonesCount_other: '{{done}} z {{count}} kamienia milowego',
  whereYouAre: 'Gdzie jesteś',
  strongest: 'Najsilniejsze: {{skill}} — {{band}}',
  growing: 'Rośnie: {{skill}} — {{band}}',
  autoProgress: 'Codzienna praktyka na ekranie głównym sama posuwa to naprzód.',
  milestones: 'Kamienie milowe',
  current: 'Tu jesteś teraz',
  upcoming: 'Wkrótce',
  locked: 'Na razie zablokowane',
  replay: 'Powtórz',
};

export const weakSpots: LocaleShape<typeof enWeakSpots> = {
  subtitle: 'Na podstawie ostatnich dwóch miesięcy praktyki. To konkretne rzeczy, w których głos wciąż się ślizga.',
  emptyTitle: 'Za mało danych',
  emptyBody: 'Trener potrzebuje jeszcze kilku sesji, by uczciwie wskazać słabe punkty. Ćwicz dalej — uzupełni się samo.',
  drill: 'Ćwiczenie: {{title}}',
};
