import type { LocaleShape } from '../../types';
import type { home as en } from '../en/home';

export const home: LocaleShape<typeof en> = {
  heading: 'Pojďme cvičit 🎧️️',
  monitorBanner: {
    title: 'Sleduj svůj hlas živě',
    subtitle: 'Zpívej volně a sleduj každý tón',
  },
  practice: 'Cvičení',
  shine: {
    title: 'Najdi. Trefuj. Zazař!',
    body: 'Cvič každý den kousek a uvidíš rozdíl!',
  },
  redo: {
    title: 'Opakovat cvičení?',
    message: 'Smažeš tím předchozí výsledky tohoto cvičení.',
  },
  plan: {
    title: 'Dnešní plán',
    morePractice: 'Další cvičení',
    preparing: 'Skládáme dnešní lekci…',
    complete: 'Cvičení hotovo — dnes skvělá práce.',
    completeExplore: 'Cvičení hotovo — skvělá práce. Vrať se zítra, nebo si dole volně vyber.',
    continue: 'Pokračovat v dnešním cvičení',
    start: 'Začít dnešní cvičení',
  },
  status: {
    completed: 'Hotovo',
    inProgress: 'Rozpracováno',
    ready: 'Připraveno',
  },
  stats: {
    accuracy: 'Přesnost',
    inARow: 'V řadě',
    practiceTime: 'Čas cvičení',
  },
  progress: {
    title: 'Tvůj pokrok',
  },
  exerciseDescription: {
    noteEcho: 'Poslechni tón a zazpívej ho zpět',
    pitchMemory: 'Poslechni tón a zazpívej ho zpět za 1 minutu',
    singInterval: 'Poslechni interval a zazpívej ho zpět',
    melodyEcho: 'Poslechni stupnici a zazpívej ji zpět',
    chordTones: 'Poslechni tóny akordu',
    majorMinor: 'Poslouchej a rozlišuj dur a moll',
    oddOneOut: 'Najdi tón, který nepatří',
    finishMelody: 'Poslechni melodii a zazpívej poslední tón',
    echoInterval: 'Poslechni interval a zopakuj ho',
  },
  firstDay: {
    title: 'Tvé první cvičení',
    subtitle: 'Dokonči ho a sestavíme týdenní plán',
  },
};
