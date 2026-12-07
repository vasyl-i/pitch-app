import type { LocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: LocaleShape<typeof en> = {
  difficulty: {
    easy: 'Lehké',
    medium: 'Střední',
    hard: 'Těžké',
  },
  verdict: {
    perfect: 'Dokonalé',
    sharp: 'Trochu vysoko',
    flat: 'Trochu nízko',
    wrong: 'Špatný tón',
    missed: 'Minuto',
  },
  rangeRun: {
    title: '{{title}}: nahoru a zpět',
    source: 'Přes tvůj rozsah a zpátky dolů',
  },
  comparison: {
    improved: 'Výborně! Bez vodítka to šlo ještě lépe.',
    held: 'Skvělá práce! Už skoro zvládneš zpívat samostatně.',
    dropped: 'Pěkná práce! Ještě pár kol s doprovodem a bude to.',
  },
};
