import type { ManyLocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: ManyLocaleShape<typeof en> = {
  keyMajor: '{{tonic}} majeur',
  keyMinor: '{{tonic}} mineur',
  keyDorian: '{{tonic}} dorien',
  keyLydian: '{{tonic}} lydien',
  keyMixolydian: '{{tonic}} mixolydien',
  keyChromatic: '{{tonic}} chromatique',
  keyPhrygian: '{{tonic}} phrygien',
  keyLocrian: '{{tonic}} locrien',
  /** how far off pitch, in words: the free tier never sees cents */
  offPitch: {
    onPitch: 'Pile juste',
    slight: 'Légèrement faux',
    noticeable: 'Nettement faux',
    far: 'Souvent faux',
  },
  /** one note's offset, in words */
  noteOffset: {
    onPitch: 'juste',
    slightSharp: 'un peu haut',
    slightFlat: 'un peu bas',
    sharp: 'haut',
    flat: 'bas',
  },
  /** the exact figure, for Premium */
  avgCentsOff: '{{cents}}¢ d’écart en moyenne',
};
