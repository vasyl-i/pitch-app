import type { ManyLocaleShape } from '../../types';
import type { staff as en, pitch as enPitch } from '../en/staff';

export const staff: ManyLocaleShape<typeof en> = {
  keyChange: {
    higher: 'Un demi-ton plus haut',
    lower: 'Un demi-ton plus bas',
    newKey: 'Nouvelle tonalité',
  },
  prompt: {
    nowIn: 'Maintenant en {{key}}',
    listenFirst: '{{change}} — écoute d’abord',
    listen: 'Écoute l’exemple',
    follow: 'Suis les notes',
    accompanied: 'Chante avec l’accompagnement',
    match: 'Colle à chaque note au plus près',
    matchHeadphones: 'Colle à chaque note — le casque donne un score plus fidèle',
    yourTurn: 'À toi',
    looping: 'En boucle — chante encore',
    solo: 'Chante sans le guide',
  },
  header: {
    todaysPractice: 'Séance du jour',
    forRange: '{{shift}} pour ta tessiture',
    wholeSong: 'Chanson entière',
  },
  /** under the live pitch dot when the voice is off the note */
  tip: {
    higher: 'Monte un peu',
    lower: 'Descends un peu',
  },
  /** the exercise's info screen, before it starts */
  intro: {
    listen: 'Écoute l’exemple',
    stopListening: 'Arrêter',
  },
  /** before singing along, when no headphones are connected */
  headphones: {
    title: 'Mets ton casque',
    body: 'Sans casque, ton micro risque de capter la musique plutôt que ta voix. Assurons-nous de bien t’entendre !',
    go: 'C’est parti',
  },
  /** the result as an Instagram-story image */
  share: {
    title: 'Partage ton résultat',
    action: 'Partager',
    /** the system share sheet, for every other app */
    more: 'Plus',
    stability: 'Stabilité',
    notes: 'Notes justes',
    notesValue: '{{sung}} sur {{total}}',
    percent: '{{value}} %',
    tagline: 'J’entraîne ma voix, une note à la fois',
  },
  /** the gear in the header and the sheet it opens */
  settings: 'Réglages',
  /** right of the progress bar: how close the note being sung is, 100% on pitch */
  liveAccuracy: '{{value}} %',
  restart: 'Recommencer',
  skipPreview: 'Passer',
  /** on the piano roll: a greyed-out note only to listen to, before the next key */
  previewNote: 'Aperçu',
  /** on the piano roll, over the note sounding in the listen step */
  listenNote: 'Écoute',
  howTo: {
    sovt: 'Garde un son petit et facile. C’est un échauffement, pas une performance.',
    warmup: 'Chante chaque note sur le son indiqué, à volume confortable. Passe d’une note à l’autre en douceur.',
    sustain: 'Respire bas et tiens chaque note bien droite, comme une ligne.',
    melody: 'Chante les paroles ou le son indiqué sur les notes. Suis le rythme et respire entre les phrases.',
    cooldown: 'Chante doucement et laisse la voix se détendre en descendant.',
    modes: 'Chante sur le son indiqué et écoute les notes qui donnent sa couleur au mode.',
    scales: 'Chante sur le son indiqué. Prends les pas inhabituels lentement jusqu’à ce qu’ils te soient familiers.',
    jazz: 'Chante sur le son indiqué. Entends chaque note de l’accord dans ta tête avant de la chanter.',
    intervals: 'Entends la deuxième note dans ta tête avant de quitter la première, puis pose-toi dessus sans glisser.',
    chromatic: 'Garde chaque demi-ton petit et précis. Chante sur le son indiqué.',
    agility: 'Reste léger et vif. Commence plus lentement si les notes se mélangent, puis accélère.',
    belt: 'Soutiens le son depuis les côtes et garde la gorge relâchée. Arrête si quelque chose se tend.',
    harmony: 'Tiens ta ligne et continue de t’écouter pendant que l’autre voix bouge.',
  },
  /** header toggle: a light haptic tap on every beat */
  metronome: 'Métronome',
  noInputTitle: 'On n’a entendu aucun chant.',
  noInputBody: 'Vérifie ton micro et réessaie — tu entendras d’abord la mélodie, puis tu la chanteras.',
  singAgain: 'Rechanter',
  singItAgain: 'Rechante-la',
  /** results card between rounds of a scale or arpeggio: on to the next key */
  nextRound: 'Tour suivant',
  couldNotStart: 'Impossible de démarrer',
  transition: {
    title: 'C’est à toi !',
    firstNote: 'Voici ta première note — pars de là.',
    singAlong: 'Chante avec la mélodie.',
  },
  summary: {
    listen: 'Écouter ma prise',
    stopListening: 'Arrêter',
    title: 'Score de la phrase',
    yourScore: 'Ton score',
    share: 'Partager le résultat',
    metaDeviation: '{{cents}}¢ d’écart en moyenne',
    metaRhythm: '{{rhythm}} % de rythme',
    comparisonTitle: 'Avec aide vs seul',
    comparisonWell: 'Tu t’es bien débrouillé seul cette fois — découvre le détail de la justesse, de la stabilité et du rythme avec Premium.',
    comparisonSlipped: 'Premium montre exactement où le guide te portait — justesse, stabilité et rythme, côte à côte.',
    unlockComparison: 'Débloquer la comparaison →',
  },
  level: {
    newbie: 'Débutant',
    newbieLine: 'On dirait que tu débutes',
    risingStar: 'Étoile montante',
    risingStarLine: 'On dirait que tu as de l’expérience',
    headliner: 'Tête d’affiche',
    headlinerLine: 'On dirait que tu chantes depuis des années',
    save: 'Enregistrer mon niveau',
  },
};

export const pitch: ManyLocaleShape<typeof enPitch> = {
  flat: 'bas',
  sharp: 'haut',
  inTune: 'juste',
  confidence: 'Confiance',
  hz: '{{value}} Hz',
  hzLower: '{{value}} hz',
};
