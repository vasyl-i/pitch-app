import type { SimpleLocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: SimpleLocaleShape<typeof en> = {
  welcome: {
    title: 'Perdeni geliştir',
    subtitle: 'Kulağını eğit. Notaları tam tuttur.\nGerçek ilerlemeyi gör.',
    cta: 'Başlayalım',
  },
  rangeStart: {
    title: 'Ses aralığını\nkeşfedelim',
    subtitle: 'Böylece her egzersizi sana göre ayarlar\nve sesini koruruz.',
  },
  results: {
    title: 'Ses aralığını buldun!',
    subtitle: 'Bundan sonraki her egzersiz sesine uyacak.',
    startOver: 'Baştan başla',
    save: 'Kaydet ve devam et',
  },
  why: {
    title: 'Ses aralığın neden önemli',
    fitsTitle: 'Her egzersizi sesine uyarlar',
    fitsBody: 'Melodiler ve alıştırmalar sana gerçekten rahat gelen sese kayar.',
    strainTitle: 'Zorlanmanı önler',
    strainBody: 'Seni asla zarar verebilecek notalara itmeyiz — rahat olmak, gösterişli olmaktan iyidir.',
    growsTitle: 'Seninle birlikte gelişir',
    growsBody: 'Ses aralığın genişledikçe fark edip güncellemeyi öneririz — hep sınırında çalışmaya devam edersin.',
  },
  goals: {
    title: 'Neyi geliştirmek\nistersin?',
    subtitle: 'Hepsini seçebilirsin',
    singInTuneDetail: 'Şarkı söylerken perdede kal.',
    hitNotesDetail: 'Notaları ve aralıkları daha net duy.',
    feelConfidentDetail: 'Sesine güven, daha özgür söyle.',
  },
  level: {
    title: 'Şarkı söyleme deneyimin ne kadar?',
    subtitle: 'Seni en iyi anlatanı seç, sana en etkili egzersizleri hazırlayalım.',
    newbieTitle: 'Şarkı söylemeye yeniyim',
    newbieDetail: 'Daha yeni başlıyorum.',
    risingStarTitle: 'Bir süredir söylüyorum',
    risingStarDetail: 'Temelleri biliyorum, biraz deneyimim var.',
    headlinerTitle: 'Deneyimli bir şarkıcıyım',
    headlinerDetail: 'Yıllardır söylüyorum.',
    unsureTitle: 'Emin değilim',
    unsureDetail: 'Hızlı bir antrenman yap, öğren!',
    startFirst: 'İlk egzersizini başlat',
    updateNote: 'Yeni egzersizler ekledik! Seviyeni söyle, onlarla yeni bir plan hazırlayalım.',
  },
  reminder: {
    title: 'Günlük hatırlatıcı',
    subtitle: 'İlerlemeni hızlandırmak için\nbildirim al.',
    setTime: 'Hatırlatıcı saatini ayarla',
  },
};
