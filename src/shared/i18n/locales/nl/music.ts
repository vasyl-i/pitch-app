import type { SimpleLocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: SimpleLocaleShape<typeof en> = {
  keyMajor: '{{tonic}}-majeur',
  keyMinor: '{{tonic}}-mineur',
  keyDorian: '{{tonic}}-dorisch',
  keyLydian: '{{tonic}}-lydisch',
  keyMixolydian: '{{tonic}}-mixolydisch',
  keyChromatic: '{{tonic}}-chromatisch',
  keyPhrygian: '{{tonic}}-frygisch',
  keyLocrian: '{{tonic}}-locrisch',
  offPitch: {
    onPitch: 'Precies zuiver',
    slight: 'Net niet zuiver',
    noticeable: 'Hoorbaar onzuiver',
    far: 'Vaak onzuiver',
  },
  noteOffset: {
    onPitch: 'zuiver',
    slightSharp: 'een beetje te hoog',
    slightFlat: 'een beetje te laag',
    sharp: 'te hoog',
    flat: 'te laag',
  },
  avgCentsOff: '{{cents}}¢ gemiddeld ernaast',
};
