import type { LocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: LocaleShape<typeof en> = {
  difficulty: {
    easy: 'Łatwy',
    medium: 'Średni',
    hard: 'Trudny',
  },
  verdict: {
    perfect: 'Idealnie',
    sharp: 'Trochę za wysoko',
    flat: 'Trochę za nisko',
    wrong: 'Zła nuta',
    missed: 'Pominięta',
  },
  rangeRun: {
    title: '{{title}}: w górę i z powrotem',
    source: 'Przez Twoją skalę głosu i z powrotem',
  },
  comparison: {
    improved: 'Świetnie! Bez podkładu wyszło Ci jeszcze lepiej.',
    held: 'Brawo! Jesteś blisko śpiewania bez pomocy.',
    dropped: 'Dobra robota! Poćwicz jeszcze kilka razy z akompaniamentem.',
  },
};
