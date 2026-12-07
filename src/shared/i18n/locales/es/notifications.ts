import type { ManyLocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: ManyLocaleShape<typeof en> = {
  reminders: [
    { title: '¿Sin tiempo para una práctica completa?', body: 'Cinco minutos bastan para cuidar tu voz hoy.' },
    { title: '¿Notas la diferencia? 👂', body: 'Vuelve al entrenamiento de afinación de hoy y mira cómo vas.' },
    { title: 'Una nota más cerca 🎵', body: 'Mejora tu afinación con pequeñas prácticas.' },
    { title: 'Tu gimnasio vocal te llama 🎤', body: '¿Todo listo para un entrenamiento rápido? Tu próxima nota te espera.' },
    { title: 'Tu voz crece con la práctica. 🎶', body: 'Un entrenamiento breve. Un paso importante.' },
    { title: 'Hagamos tuyas esas notas.', body: 'Cinco minutos. Un pequeño logro.' },
    { title: 'Tu próximo avance empieza con una nota.', body: 'Mantén tu oído curioso. 👂' },
    { title: '¿Todo listo para encontrar tu tono?', body: 'Tu voz merece cinco minutos hoy.' },
  ],
  catchUp: [
    { title: 'Un poco de música antes de acabar el día 🌙', body: 'Dedica cinco minutos a ti y a tu voz.' },
    { title: 'Cada regreso cuenta 🩵', body: '¿Te saltaste un día? No pasa nada. Seguimos donde lo dejaste.' },
  ],
  screen: {
    title: 'Estás al día',
    body: 'Nada nuevo por ahora. Aquí aparecerán los recordatorios de práctica y las novedades.',
  },
  channel: {
    name: 'Recordatorios de práctica',
    description: 'Recordatorios diarios de práctica',
  },
};
