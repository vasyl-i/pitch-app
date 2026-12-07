import type { SimpleLocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: SimpleLocaleShape<typeof en> = {
  heading: 'Tijd om te oefenen 🎧️️',
  monitorBanner: {
    title: 'Zie je stem live',
    subtitle: 'Zing vrij en zie elke noot',
  },
  practice: 'Oefenen',
  shine: {
    title: 'Vind. Raak. Schitter!',
    body: 'Oefen elke dag een beetje en zie het verschil!',
  },
  redo: {
    title: 'Oefening opnieuw?',
    message: 'Hiermee wis je je eerdere resultaten van deze oefening.',
  },
  plan: {
    title: 'Plan van vandaag',
    morePractice: 'Meer oefenen',
    preparing: 'De sessie van vandaag wordt klaargezet…',
    complete: 'Oefening klaar — goed gedaan vandaag.',
    completeExplore: 'Oefening klaar — goed gedaan. Kom morgen terug, of ga hieronder vrij op ontdekking.',
    continue: 'Ga door met vandaag',
    start: 'Start de oefening van vandaag',
  },
  status: {
    completed: 'Voltooid',
    inProgress: 'Bezig',
    ready: 'Klaar',
  },
  stats: {
    accuracy: 'Zuiverheid',
    inARow: 'Op rij',
    practiceTime: 'Oefentijd',
  },
  progress: {
    title: 'Je voortgang',
  },
  exerciseDescription: {
    noteEcho: 'Hoor een noot en zing hem na',
    pitchMemory: 'Hoor een noot en zing hem na een minuut na',
    singInterval: 'Hoor een interval en zing het na',
    melodyEcho: 'Hoor een toonladder en zing hem na',
    chordTones: 'Hoor de tonen van een akkoord',
    majorMinor: 'Luister en hoor majeur van mineur',
    oddOneOut: 'Vind de noot die er niet bij hoort',
    finishMelody: 'Hoor een melodie en zing de laatste noot',
    echoInterval: 'Hoor een interval en zing het na',
  },
  firstDay: {
    title: 'Je eerste oefening',
    subtitle: 'Rond hem af voor je weekplan',
  },
};
