import type { FewLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: FewLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Ușor',
    medium: 'Mediu',
    hard: 'Greu',
  },
  verdict: {
    perfect: 'Perfect',
    sharp: 'Puțin sus',
    flat: 'Puțin jos',
    wrong: 'Notă greșită',
    missed: 'Ratat',
  },
  rangeRun: {
    title: '{{title}}: sus și înapoi',
    source: 'Prin registrul tău și înapoi în jos',
  },
  comparison: {
    improved: 'Excelent! Ai cântat chiar mai bine fără ghid.',
    held: 'Bravo! Ești aproape gata să cânți singur.',
    dropped: 'Bună treabă! Mai exersează de câteva ori cu acompaniament.',
  },
};
