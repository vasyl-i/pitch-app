import type { ManyLocaleShape } from '../../types';
import type { exercises as en } from '../en/exercises';

export const exercises: ManyLocaleShape<typeof en> = {
  subtitle: 'Practica cualquier ejercicio libremente, a tu ritmo.',
  best: 'mejor {{score}}',
  speedA11y: 'Velocidad {{bpm}} pulsos por minuto',
  bpm: '{{bpm}} ppm',
  /** caption over the bare-number speed chips on the practice screen */
  speedCaption: 'Velocidad, ppm',
  keysA11y: 'Tonalidades {{direction}}',
  lowToHigh: 'De grave a agudo',
  highToLow: 'De agudo a grave',
  /** library row button: sing the song from start to end, not just its verse */
  wholeSong: 'Canción completa',
  wholeSongA11y: 'Cantar la canción completa',
  premium: {
    subtitle: 'Acceso ilimitado a los ejercicios',
    unlock: 'Desbloquear',
  },
  /** a row's ⋮ menu */
  menu: {
    label: 'Más opciones',
    addToToday: 'Añadir a la práctica de hoy',
    about: 'Sobre el ejercicio',
    added: 'Añadido a la práctica de hoy',
    addedBody: 'Solo por hoy — tu plan sigue igual.',
    alreadyAdded: 'Ya está en la práctica de hoy',
  },
};
