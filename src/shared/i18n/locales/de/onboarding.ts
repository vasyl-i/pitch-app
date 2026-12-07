import type { SimpleLocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: SimpleLocaleShape<typeof en> = {
  welcome: {
    title: 'Sing sauberer',
    subtitle: 'Trainiere dein Gehör. Triff jeden Ton.\nSieh echten Fortschritt.',
    cta: 'Los geht’s',
  },
  rangeStart: {
    title: 'Finden wir deinen\nStimmumfang',
    subtitle: 'So passen wir jede Übung an dich an\nund schonen deine Stimme.',
  },
  results: {
    title: 'Du hast deinen Umfang gefunden!',
    subtitle: 'Jede Übung passt ab jetzt zu deiner Stimme.',
    startOver: 'Neu starten',
    save: 'Speichern und weiter',
  },
  why: {
    title: 'Warum der Umfang zählt',
    fitsTitle: 'Jede Übung passt zu deiner Stimme',
    fitsBody: 'Melodien und Übungen wandern in die Lage, die für dich wirklich bequem ist.',
    strainTitle: 'Schützt vor Überanstrengung',
    strainBody: 'Wir drängen dich nie zu Tönen, die wehtun könnten – bequem schlägt beeindruckend.',
    growsTitle: 'Wächst mit dir',
    growsBody: 'Wächst dein Umfang, merken wir das und bieten dir an, ihn zu aktualisieren – so übst du immer an deiner Grenze.',
  },
  goals: {
    title: 'Was möchtest du\nverbessern?',
    subtitle: 'Wähle alles, was passt',
    singInTuneDetail: 'Beim Singen von Liedern auf dem Ton bleiben.',
    hitNotesDetail: 'Töne und Intervalle klarer hören.',
    feelConfidentDetail: 'Deiner Stimme vertrauen und freier singen.',
  },
  level: {
    title: 'Wie viel Gesangserfahrung hast du?',
    subtitle: 'Wähl, was am besten passt, und wir stellen dir die wirksamsten Übungen zusammen.',
    newbieTitle: 'Ich bin ganz neu im Singen',
    newbieDetail: 'Ich fange gerade erst an.',
    risingStarTitle: 'Ich singe schon eine Weile',
    risingStarDetail: 'Ich kenne die Grundlagen und habe etwas Erfahrung.',
    headlinerTitle: 'Ich bin erfahren im Singen',
    headlinerDetail: 'Ich singe seit Jahren.',
    unsureTitle: 'Ich bin nicht sicher',
    unsureDetail: 'Mach ein kurzes Workout und finde es heraus!',
    startFirst: 'Erste Übung starten',
    updateNote: 'Wir haben neue Übungen! Sag uns dein Level, dann bauen wir dir einen frischen Plan damit.',
  },
  reminder: {
    title: 'Tägliche Erinnerung',
    subtitle: 'Lass dich erinnern, um schneller\nvoranzukommen.',
    setTime: 'Erinnerungszeit festlegen',
  },
};
