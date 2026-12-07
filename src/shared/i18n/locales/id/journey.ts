import type { SimpleLocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: SimpleLocaleShape<typeof en> = {
  title: 'Perjalananmu',
  subtitle: 'Setiap kemampuan yang kamu bangun, satu tonggak demi satu.',
  milestonesCount_one: '{{done}} dari {{count}} tonggak',
  milestonesCount_other: '{{done}} dari {{count}} tonggak',
  whereYouAre: 'Posisimu',
  strongest: 'Terkuat: {{skill}} — {{band}}',
  growing: 'Berkembang: {{skill}} — {{band}}',
  autoProgress: 'Latihan harianmu di Beranda memajukan ini secara otomatis.',
  milestones: 'Tonggak',
  current: 'Posisimu sekarang',
  upcoming: 'Akan datang',
  locked: 'Terkunci untuk sekarang',
  replay: 'Ulangi',
};

export const weakSpots: SimpleLocaleShape<typeof enWeakSpots> = {
  subtitle: 'Dibuat dari latihanmu dua bulan terakhir. Ini hal-hal spesifik yang masih sering meleset di suaramu.',
  emptyTitle: 'Datanya belum cukup',
  emptyBody: 'Pelatihmu butuh beberapa sesi lagi untuk menyebut titik lemah dengan jujur. Teruslah berlatih — ini terisi sendiri.',
  drill: 'Latihan: {{title}}',
};
