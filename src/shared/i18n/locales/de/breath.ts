import type { SimpleLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: SimpleLocaleShape<typeof en> = {
  section: 'Atemkontrolle',
  sectionTagline: 'Baue den gleichmäßigen Atem auf, der jeden Ton trägt.',
  title: 'Langes „sss“',
  subtitle: 'Ein Atemzug, so lang du kannst',
  rowDescription: 'Zisch auf einem Atemzug so lange du kannst',
  best: 'Bestzeit {{seconds}} Sek.',
  intro: {
    heading: 'Ein Atemzug, ein langes „sss“',
    body: 'Atme tief ein und lass die Luft dann als gleichmäßiges, leises „sssss“ so lange wie möglich ausströmen. Der Timer startet mit deinem Zischen und stoppt, wenn es endet.',
    goal: 'Um die 30 Sekunden sind ein gutes Ergebnis.',
    start: 'Start',
  },
  calibrating: 'Sei kurz still …',
  waiting: 'Atme ein und starte dein „sss“',
  hissing: 'Schön gleichmäßig',
  cantHear: 'Wir hören dich noch nicht. Halt das Handy etwas näher.',
  tooNoisy: 'Hier ist es zu laut, um dein Zischen zu hören. Such dir einen ruhigeren Ort und versuch es noch mal.',
  interrupted: 'Kurz pausiert – es geht gleich weiter …',
  couldNotStart: 'Zuhören konnte nicht starten',
  seconds: '{{value}} Sek.',
  result: {
    heading: 'Deine Zeit',
    newBest: 'Neue Bestzeit!',
    bestSoFar: 'Deine Bestzeit: {{seconds}} Sek.',
    recent: 'Letzte Versuche',
    tryAgain: 'Nochmal',
    done: 'Fertig',
  },
};
