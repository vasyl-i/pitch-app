import type { SimpleLocaleShape } from '../../types';
import type { exercise as en } from '../en/exercise';

export const exercise: SimpleLocaleShape<typeof en> = {
  difficulty: {
    easy: 'Mudah',
    medium: 'Sedang',
    hard: 'Sulit',
  },
  verdict: {
    perfect: 'Sempurna',
    sharp: 'Agak tinggi',
    flat: 'Agak rendah',
    wrong: 'Nada salah',
    missed: 'Terlewat',
  },
  rangeRun: {
    title: '{{title}}: naik dan turun',
    source: 'Menembus rentang suaramu lalu turun lagi',
  },
  comparison: {
    improved: 'Hebat! Kamu bernyanyi lebih baik tanpa pemandu.',
    held: 'Kerja bagus! Sebentar lagi kamu siap bernyanyi sendiri.',
    dropped: 'Bagus! Latihan lagi beberapa kali dengan iringan.',
  },
};
