import type { ManyLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: ManyLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Facile',
    medium: 'Moyen',
    hard: 'Difficile',
  },
  verdict: {
    perfect: 'Parfait',
    sharp: 'Un peu haut',
    flat: 'Un peu bas',
    wrong: 'Mauvaise note',
    missed: 'Manqué',
  },
  rangeRun: {
    title: '{{title}} : aller-retour',
    source: 'À travers ta tessiture, aller-retour',
  },
  comparison: {
    improved: 'Excellent ! Tu as encore mieux chanté sans le guide.',
    held: 'Bravo ! Tu es presque prêt à le chanter seul.',
    dropped: 'Beau travail ! Entraîne-toi encore quelques fois avec l’accompagnement.',
  },
};
