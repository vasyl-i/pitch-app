import type { SimpleLocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: SimpleLocaleShape<typeof en> = {
  reminders: [
    { title: 'Tam pratiğe vaktin yok mu?', body: 'Bugün sesin için beş dakika yeter.' },
    { title: 'Farkı duyuyor musun? 👂', body: 'Bugünün perde antrenmanına dön ve nasıl gittiğini gör.' },
    { title: 'Bir nota daha yakın 🎵', body: 'Perde doğruluğunu küçük pratiklerle adım adım geliştir.' },
    { title: 'Ses salonun seni bekliyor 🎤', body: 'Hızlı bir antrenmana hazır mısın? Sıradaki nota bekliyor.' },
    { title: 'Sesin pratikle gelişir. 🎶', body: 'Küçük bir antrenman. Anlamlı bir adım.' },
    { title: 'Bu notaları senin yapalım.', body: 'Beş dakika. Küçük bir zafer.' },
    { title: 'Bir sonraki atılımın tek bir notayla başlar.', body: 'Kulaklarını meraklı tut. 👂' },
    { title: 'Perdeni bulmaya hazır mısın?', body: 'Sesin bugün beş dakikayı hak ediyor.' },
  ],
  catchUp: [
    { title: 'Gün bitmeden biraz müzik 🌙', body: 'Kendine ve sesine beş dakika ayır.' },
    { title: 'Her dönüş değerlidir 🩵', body: 'Bir gün mü kaçırdın? Sorun değil. Kaldığın yerden devam edelim.' },
  ],
  screen: {
    title: 'Her şey güncel',
    body: 'Şimdilik yeni bir şey yok. Pratik hatırlatıcıları ve güncellemeler burada görünür.',
  },
  channel: {
    name: 'Pratik hatırlatıcıları',
    description: 'Günlük pratik hatırlatıcıları',
  },
};
