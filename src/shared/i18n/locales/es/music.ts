import type { ManyLocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: ManyLocaleShape<typeof en> = {
  keyMajor: '{{tonic}} mayor',
  keyMinor: '{{tonic}} menor',
  keyDorian: '{{tonic}} dórico',
  keyLydian: '{{tonic}} lidio',
  keyMixolydian: '{{tonic}} mixolidio',
  keyChromatic: '{{tonic}} cromático',
  keyPhrygian: '{{tonic}} frigio',
  keyLocrian: '{{tonic}} locrio',
  /** how far off pitch, in words: the free tier never sees cents */
  offPitch: {
    onPitch: 'Justo afinado',
    slight: 'Ligeramente desafinado',
    noticeable: 'Claramente desafinado',
    far: 'Con frecuencia desafinado',
  },
  /** one note's offset, in words */
  noteOffset: {
    onPitch: 'afinada',
    slightSharp: 'un poco alta',
    slightFlat: 'un poco baja',
    sharp: 'alta',
    flat: 'baja',
  },
  /** the exact figure, for Premium */
  avgCentsOff: '{{cents}}¢ de desviación media',
};
