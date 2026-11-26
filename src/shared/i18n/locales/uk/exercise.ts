import type { LocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: LocaleShape<typeof en> = {
  difficulty: {
    easy: 'Легкий',
    medium: 'Середній',
    hard: 'Складний',
  },
  verdict: {
    perfect: 'Ідеально',
    sharp: 'Трохи вище',
    flat: 'Трохи нижче',
    wrong: 'Не та нота',
    missed: 'Пропущено',
  },
  rangeRun: {
    title: '{{title}}: вгору і назад',
    source: 'Через ваш діапазон і назад униз',
  },
  comparison: {
    improved: 'Чудово! Без підказки ви заспівали ще краще.',
    held: 'Чудова робота! Ви майже готові співати це самостійно.',
    dropped: 'Гарна робота! Потренуйтеся з акомпанементом ще кілька разів.',
  },
};
