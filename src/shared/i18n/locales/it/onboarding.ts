import type { ManyLocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: ManyLocaleShape<typeof en> = {
  welcome: {
    title: 'Migliora la tua intonazione',
    subtitle: 'Allena l’orecchio. Centra le note.\nVedi progressi veri.',
    cta: 'Iniziamo',
  },
  rangeStart: {
    title: 'Scopriamo la tua\nestensione vocale',
    subtitle: 'Ci aiuta a personalizzare ogni esercizio\ne a proteggere la tua voce.',
  },
  results: {
    title: 'Hai trovato la tua estensione!',
    subtitle: 'Da ora ogni esercizio sarà su misura per la tua voce.',
    startOver: 'Ricomincia',
    save: 'Salva e continua',
  },
  why: {
    title: 'Perché l’estensione conta',
    fitsTitle: 'Adatta ogni esercizio alla tua voce',
    fitsBody: 'Melodie ed esercizi si spostano nel registro che per te è davvero comodo.',
    strainTitle: 'Ti evita sforzi',
    strainBody: 'Non ti spingiamo mai verso note che potrebbero farti male: meglio comodo che spettacolare.',
    growsTitle: 'Cresce con te',
    growsBody: 'Quando l’estensione migliora, lo notiamo e ti proponiamo di aggiornarla: continuerai a lavorare al limite delle tue possibilità.',
  },
  goals: {
    title: 'Cosa vorresti\nmigliorare?',
    subtitle: 'Scegli tutto ciò che vale per te',
    singInTuneDetail: 'Restare in tono mentre canti i brani.',
    hitNotesDetail: 'Sentire note e intervalli con più chiarezza.',
    feelConfidentDetail: 'Fidarti della tua voce e cantare con più libertà.',
  },
  level: {
    title: 'Quanta esperienza hai nel canto?',
    subtitle: 'Scegli la risposta che ti descrive meglio e prepareremo gli esercizi più efficaci per te.',
    newbieTitle: 'Sono alle prime armi',
    newbieDetail: 'Sto appena iniziando.',
    risingStarTitle: 'Canto da un po’',
    risingStarDetail: 'Conosco le basi e un po’ di esperienza ce l’ho.',
    headlinerTitle: 'Ho molta esperienza',
    headlinerDetail: 'Canto da anni.',
    unsureTitle: 'Non lo so',
    unsureDetail: 'Fai un workout veloce e scoprilo!',
    startFirst: 'Inizia il primo esercizio',
    updateNote: 'Abbiamo aggiunto nuovi esercizi! Dicci il tuo livello e creeremo un nuovo piano con quelli.',
  },
  reminder: {
    title: 'Promemoria giornaliero',
    subtitle: 'Ricevi notifiche per accelerare\ni tuoi progressi.',
    setTime: 'Imposta l’orario del promemoria',
  },
};
