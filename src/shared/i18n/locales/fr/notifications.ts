import type { ManyLocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: ManyLocaleShape<typeof en> = {
  reminders: [
    { title: 'Pas le temps pour une séance complète ?', body: 'Cinq minutes suffisent pour prendre soin de ta voix aujourd’hui.' },
    { title: 'Tu entends la différence ? 👂', body: 'Reviens pour l’entraînement du jour et vois où tu en es.' },
    { title: 'Une note de plus 🎵', body: 'Gagne en justesse, un petit entraînement à la fois.' },
    { title: 'Ta salle de sport vocale t’appelle 🎤', body: 'Prêt pour un petit entraînement ? Ta prochaine note t’attend.' },
    { title: 'Ta voix progresse en s’entraînant. 🎶', body: 'Un mini-entraînement. Un vrai pas en avant.' },
    { title: 'Faisons de ces notes les tiennes.', body: 'Cinq minutes. Une petite victoire.' },
    { title: 'Ta prochaine avancée commence par une note.', body: 'Garde l’oreille curieuse. 👂' },
    { title: 'Prêt à trouver ta justesse ?', body: 'Ta voix mérite cinq minutes aujourd’hui.' },
  ],
  catchUp: [
    { title: 'Un peu de musique avant la fin de la journée 🌙', body: 'Prends cinq minutes pour toi et ta voix.' },
    { title: 'Chaque retour compte 🩵', body: 'Un jour manqué ? Pas de souci. On reprend où tu t’es arrêté.' },
  ],
  screen: {
    title: 'Tu es à jour',
    body: 'Rien de nouveau pour l’instant. Les rappels et nouveautés apparaîtront ici.',
  },
  channel: {
    name: 'Rappels d’entraînement',
    description: 'Rappels d’entraînement quotidiens',
  },
};
