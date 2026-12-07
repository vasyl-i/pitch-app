import type { SimpleLocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: SimpleLocaleShape<typeof en> = {
  welcome: {
    title: 'Tingkatkan ketepatan nadamu',
    subtitle: 'Latih telingamu. Tepat di setiap nada.\nLihat kemajuan nyata.',
    cta: 'Mulai',
  },
  rangeStart: {
    title: 'Yuk, temukan\nrentang suaramu',
    subtitle: 'Ini membantu kami menyesuaikan setiap latihan\ndan menjaga suaramu.',
  },
  results: {
    title: 'Rentangmu ketemu!',
    subtitle: 'Semua latihan mulai sekarang akan pas dengan suaramu.',
    startOver: 'Ulangi',
    save: 'Simpan & lanjut',
  },
  why: {
    title: 'Kenapa rentang itu penting',
    fitsTitle: 'Menyesuaikan latihan dengan suaramu',
    fitsBody: 'Melodi dan latihan bergeser ke register yang nyaman untukmu.',
    strainTitle: 'Menjauhkanmu dari ketegangan',
    strainBody: 'Kami tak pernah mendorongmu ke nada yang bisa menyakitkan — nyaman lebih penting daripada mengesankan.',
    growsTitle: 'Tumbuh bersamamu',
    growsBody: 'Saat rentangmu berkembang, kami akan menyadarinya dan menawarkan pembaruan — kamu terus berlatih di batas kemampuanmu.',
  },
  goals: {
    title: 'Apa yang ingin\nkamu tingkatkan?',
    subtitle: 'Pilih semua yang sesuai',
    singInTuneDetail: 'Tetap tepat nada saat menyanyikan lagu.',
    hitNotesDetail: 'Dengar nada dan interval lebih jelas.',
    feelConfidentDetail: 'Percaya suaramu dan bernyanyi lebih bebas.',
  },
  level: {
    title: 'Seberapa berpengalaman kamu bernyanyi?',
    subtitle: 'Pilih yang paling cocok denganmu, dan kami siapkan latihan paling efektif untukmu.',
    newbieTitle: 'Aku baru mulai bernyanyi',
    newbieDetail: 'Aku baru memulai.',
    risingStarTitle: 'Aku sudah lumayan lama bernyanyi',
    risingStarDetail: 'Aku tahu dasarnya dan punya sedikit pengalaman.',
    headlinerTitle: 'Aku penyanyi berpengalaman',
    headlinerDetail: 'Aku sudah bernyanyi bertahun-tahun.',
    unsureTitle: 'Aku tidak yakin',
    unsureDetail: 'Coba latihan singkat dan cari tahu!',
    startFirst: 'Mulai latihan pertama',
    updateNote: 'Ada latihan baru! Beri tahu levelmu dan kami buatkan rencana baru dengan latihan itu.',
  },
  reminder: {
    title: 'Pengingat harian',
    subtitle: 'Aktifkan notifikasi untuk mempercepat\nkemajuanmu.',
    setTime: 'Atur jam pengingat',
  },
};
