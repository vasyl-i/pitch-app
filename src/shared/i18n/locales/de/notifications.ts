import type { SimpleLocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: SimpleLocaleShape<typeof en> = {
  reminders: [
    { title: 'Keine Zeit für ein volles Training?', body: 'Fünf Minuten reichen, um heute für deine Stimme da zu sein.' },
    { title: 'Hörst du den Unterschied? 👂', body: 'Komm zum heutigen Tonhöhen-Workout und sieh, wo du stehst.' },
    { title: 'Einen Ton näher 🎵', body: 'Verbessere deine Treffsicherheit, ein kleines Training nach dem anderen.' },
    { title: 'Dein Stimm-Gym ruft 🎤', body: 'Lust auf ein kurzes Workout? Dein nächster Ton wartet.' },
    { title: 'Deine Stimme wächst mit dem Üben. 🎶', body: 'Ein kleines Workout. Ein echter Schritt.' },
    { title: 'Mach diese Töne zu deinen.', body: 'Fünf Minuten. Ein kleiner Erfolg.' },
    { title: 'Dein nächster Durchbruch beginnt mit einem Ton.', body: 'Bleib mit den Ohren neugierig. 👂' },
    { title: 'Bereit, deinen Ton zu finden?', body: 'Deine Stimme hat heute fünf Minuten verdient.' },
  ],
  catchUp: [
    { title: 'Etwas Musik vor Tagesende 🌙', body: 'Nimm dir fünf Minuten für dich und deine Stimme.' },
    { title: 'Jedes Comeback zählt 🩵', body: 'Einen Tag verpasst? Kein Problem. Mach da weiter, wo du aufgehört hast.' },
  ],
  screen: {
    title: 'Alles auf dem neuesten Stand',
    body: 'Gerade gibt es nichts Neues. Hier erscheinen Trainingserinnerungen und Neuigkeiten.',
  },
  channel: {
    name: 'Trainingserinnerungen',
    description: 'Tägliche Trainingserinnerungen',
  },
};
