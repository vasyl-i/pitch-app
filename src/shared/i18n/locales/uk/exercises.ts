import type { LocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: LocaleShape<typeof en> = {
  subtitle: 'Будь-яка вправа — у вашому темпі.',
  best: 'найкраще {{score}}',
  speedA11y: 'Темп {{bpm}} ударів на хвилину',
  bpm: '{{bpm}} уд/хв',
  speedCaption: 'Темп, уд/хв',
  keysA11y: 'Тональності {{direction}}',
  lowToHigh: 'Знизу вгору',
  wholeSong: 'Уся пісня',
  wholeSongA11y: 'Заспівати всю пісню',
  highToLow: 'Згори вниз',
  premium: {
    subtitle: 'Необмежений доступ до вправ',
    unlock: 'Відкрити',
  },
  menu: {
    label: 'Більше дій',
    addToToday: 'Додати до сьогодні',
    about: 'Про вправу',
    added: 'Додано до сьогоднішньої практики',
    addedBody: 'Лише на сьогодні — ваш план не зміниться.',
    alreadyAdded: 'Уже є в сьогоднішній практиці',
  },
};
