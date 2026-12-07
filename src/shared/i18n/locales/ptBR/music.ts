import type { ManyLocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: ManyLocaleShape<typeof en> = {
  keyMajor: '{{tonic}} maior',
  keyMinor: '{{tonic}} menor',
  keyDorian: '{{tonic}} dórico',
  keyLydian: '{{tonic}} lídio',
  keyMixolydian: '{{tonic}} mixolídio',
  keyChromatic: '{{tonic}} cromático',
  keyPhrygian: '{{tonic}} frígio',
  keyLocrian: '{{tonic}} lócrio',
  offPitch: {
    onPitch: 'Afinado',
    slight: 'Levemente desafinado',
    noticeable: 'Bastante desafinado',
    far: 'Muitas vezes desafinado',
  },
  noteOffset: {
    onPitch: 'afinado',
    slightSharp: 'um pouco acima',
    slightFlat: 'um pouco abaixo',
    sharp: 'acima',
    flat: 'abaixo',
  },
  avgCentsOff: 'desvio médio de {{cents}}¢',
};
