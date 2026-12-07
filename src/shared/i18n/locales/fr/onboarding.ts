import type { ManyLocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: ManyLocaleShape<typeof en> = {
  welcome: {
    title: 'Améliore ta justesse',
    subtitle: 'Entraîne ton oreille. Chante juste.\nVois de vrais progrès.',
    cta: 'C’est parti',
  },
  rangeStart: {
    title: 'Découvrons ta\ntessiture',
    subtitle: 'Cela nous aide à personnaliser chaque exercice\net à protéger ta voix.',
  },
  results: {
    title: 'Tu as trouvé ta tessiture !',
    subtitle: 'Chaque exercice sera désormais adapté à ta voix.',
    startOver: 'Recommencer',
    save: 'Enregistrer et continuer',
  },
  why: {
    title: 'Pourquoi ta tessiture compte',
    fitsTitle: 'Adapte chaque exercice à ta voix',
    fitsBody: 'Mélodies et exercices se placent dans le registre qui est vraiment confortable pour toi.',
    strainTitle: 'T’évite les efforts',
    strainBody: 'On ne te pousse jamais vers des notes qui pourraient faire mal — le confort passe avant l’exploit.',
    growsTitle: 'Évolue avec toi',
    growsBody: 'Quand ta tessiture s’élargit, on le remarque et on te propose de la mettre à jour — tu t’entraînes toujours à la limite de tes capacités.',
  },
  goals: {
    title: 'Qu’aimerais-tu\naméliorer ?',
    subtitle: 'Choisis tout ce qui te correspond',
    singInTuneDetail: 'Rester juste en chantant des chansons.',
    hitNotesDetail: 'Entendre plus clairement notes et intervalles.',
    feelConfidentDetail: 'Faire confiance à ta voix et chanter plus librement.',
  },
  level: {
    title: 'Quelle est ton expérience du chant ?',
    subtitle: 'Choisis ce qui te décrit le mieux, et on te prépare les exercices les plus efficaces.',
    newbieTitle: 'Je débute complètement',
    newbieDetail: 'Je me lance tout juste.',
    risingStarTitle: 'Je chante depuis un moment',
    risingStarDetail: 'Je connais les bases et j’ai un peu d’expérience.',
    headlinerTitle: 'Je suis un chanteur expérimenté',
    headlinerDetail: 'Je chante depuis des années.',
    unsureTitle: 'Je ne sais pas',
    unsureDetail: 'Fais un petit test pour le découvrir !',
    startFirst: 'Commencer ton premier exercice',
    updateNote: 'On a ajouté de nouveaux exercices ! Dis-nous ton niveau et on te crée un nouveau plan avec eux.',
  },
  reminder: {
    title: 'Rappel quotidien',
    subtitle: 'Reçois des notifications pour\naccélérer ta progression.',
    setTime: 'Choisir l’heure du rappel',
  },
};
