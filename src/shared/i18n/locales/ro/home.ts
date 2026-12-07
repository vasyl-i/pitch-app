import type { FewLocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: FewLocaleShape<typeof en> = {
  heading: 'Hai să exersăm 🎧️️',
  monitorBanner: {
    title: 'Vezi-ți vocea live',
    subtitle: 'Cântă liber și urmărește fiecare notă',
  },
  practice: 'Exersează',
  shine: {
    title: 'Găsește. Nimerește. Strălucește!',
    body: 'Exersează puțin în fiecare zi și vezi diferența!',
  },
  redo: {
    title: 'Refaci exercițiul?',
    message: 'Se vor șterge rezultatele anterioare ale acestui exercițiu.',
  },
  plan: {
    title: 'Planul de azi',
    morePractice: 'Mai multă exersare',
    preparing: 'Pregătim sesiunea de azi…',
    complete: 'Exersare terminată — bravo pentru azi.',
    completeExplore: 'Exersare terminată — bravo. Revino mâine sau explorează liber mai jos.',
    continue: 'Continuă exersarea de azi',
    start: 'Începe exersarea de azi',
  },
  status: {
    completed: 'Terminat',
    inProgress: 'În curs',
    ready: 'Gata',
  },
  stats: {
    accuracy: 'Acuratețe',
    inARow: 'Consecutiv',
    practiceTime: 'Timp de exersare',
  },
  progress: {
    title: 'Progresul tău',
  },
  exerciseDescription: {
    noteEcho: 'Ascultă o notă și cântă-o înapoi',
    pitchMemory: 'Ascultă o notă și cântă-o înapoi într-un minut',
    singInterval: 'Ascultă un interval și cântă-l înapoi',
    melodyEcho: 'Ascultă o gamă și cântă-o înapoi',
    chordTones: 'Ascultă sunetele unui acord',
    majorMinor: 'Ascultă și deosebește major de minor',
    oddOneOut: 'Găsește nota care nu se potrivește',
    finishMelody: 'Ascultă o melodie și cântă ultima notă',
    echoInterval: 'Ascultă un interval și repetă-l',
  },
  firstDay: {
    title: 'Prima ta exersare',
    subtitle: 'Termină-o ca să-ți construim planul săptămânal',
  },
};
