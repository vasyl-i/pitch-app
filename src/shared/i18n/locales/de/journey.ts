import type { SimpleLocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: SimpleLocaleShape<typeof en> = {
  title: 'Deine Reise',
  subtitle: 'Jede Fähigkeit, die du aufbaust, Meilenstein für Meilenstein.',
  milestonesCount_one: '{{done}} von {{count}} Meilenstein',
  milestonesCount_other: '{{done}} von {{count}} Meilensteinen',
  whereYouAre: 'Dein Stand',
  strongest: 'Am stärksten: {{skill}} – {{band}}',
  growing: 'Im Aufbau: {{skill}} – {{band}}',
  autoProgress: 'Dein tägliches Training auf der Startseite bringt dich automatisch voran.',
  milestones: 'Meilensteine',
  current: 'Dein Stand jetzt',
  upcoming: 'Als Nächstes',
  locked: 'Noch gesperrt',
  replay: 'Nochmal',
};

export const weakSpots: SimpleLocaleShape<typeof enWeakSpots> = {
  subtitle: 'Basiert auf deinen letzten zwei Monaten. Hier rutscht deine Stimme immer wieder ab.',
  emptyTitle: 'Noch zu wenig Daten',
  emptyBody: 'Dein Coach braucht noch ein paar Einheiten, um ehrlich eine Schwäche zu nennen. Üb weiter – das füllt sich von selbst.',
  drill: 'Übung: {{title}}',
};
