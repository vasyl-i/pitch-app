import type { SimpleLocaleShape } from '../../types';
import type { journey as en, weakSpots as enWeakSpots } from '../en/journey';

export const journey: SimpleLocaleShape<typeof en> = {
  title: 'Yolculuğun',
  subtitle: 'Geliştirdiğin her yetenek, adım adım.',
  milestonesCount_one: '{{done}}/{{count}} aşama',
  milestonesCount_other: '{{done}}/{{count}} aşama',
  whereYouAre: 'Neredesin',
  strongest: 'En güçlü: {{skill}} — {{band}}',
  growing: 'Gelişen: {{skill}} — {{band}}',
  autoProgress: 'Ana sayfadaki günlük pratiğin bunu otomatik ilerletir.',
  milestones: 'Aşamalar',
  current: 'Şu an buradasın',
  upcoming: 'Sırada',
  locked: 'Şimdilik kilitli',
  replay: 'Tekrar oyna',
};

export const weakSpots: SimpleLocaleShape<typeof enWeakSpots> = {
  subtitle: 'Son iki aylık pratiğinden çıkarıldı. Sesinin sürekli takıldığı noktalar bunlar.',
  emptyTitle: 'Henüz yeterli veri yok',
  emptyBody: 'Koçun zayıf noktanı dürüstçe söyleyebilmek için birkaç oturuma daha ihtiyaç duyuyor. Çalışmaya devam et — burası kendiliğinden dolar.',
  drill: 'Alıştırma: {{title}}',
};
