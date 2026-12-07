import type { ManyLocaleShape } from '../../types';
import type { common as en, nav as enNav } from '../en/common';

export const common: ManyLocaleShape<typeof en> = {
  back: 'Atrás',
  close: 'Cerrar',
  cancel: 'Cancelar',
  continue: 'Continuar',
  start: 'Empezar',
  skip: 'Omitir',
  save: 'Guardar',
  tryAgain: 'Intentar de nuevo',
  notNow: 'Ahora no',
  openSettings: 'Abrir Ajustes',
  delete: 'Eliminar',
  and: ' y ',
  next: 'Siguiente',
  done: 'Listo',
  goBack: 'Volver',
  error: 'Error',
  tryAgainLater: 'Inténtalo de nuevo más tarde',
  somethingWentWrong: 'Algo salió mal',
  dontShowAgain: 'No volver a mostrar',
  reminderHour: 'Hora del recordatorio',
  reminderMinute: 'Minuto del recordatorio',
  minutesShort_one: '{{count}} min',
  minutesShort_many: '{{count}} min',
  minutesShort_other: '{{count}} min',
  /** an average duration, e.g. a plan step's length */
  approxSeconds_one: '~{{count}} s',
  approxSeconds_many: '~{{count}} s',
  approxSeconds_other: '~{{count}} s',
  approxMinutes_one: '~{{count}} min',
  approxMinutes_many: '~{{count}} min',
  approxMinutes_other: '~{{count}} min',
  daysShort_one: '{{count}} d',
  daysShort_many: '{{count}} d',
  daysShort_other: '{{count}} d',
  offline: 'Sin conexión',
  offlineToastTitle: 'Sin conexión',
  offlineToastMessage: 'Tu progreso se guarda en este dispositivo y se sincronizará cuando vuelvas a tener conexión.',
};

export const nav: ManyLocaleShape<typeof enNav> = {
  home: 'Inicio',
  exercises: 'Ejercicios',
  progress: 'Progreso',
  account: 'Cuenta',
};
