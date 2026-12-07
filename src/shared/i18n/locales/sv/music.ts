import type { SimpleLocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: SimpleLocaleShape<typeof en> = {
  keyMajor: '{{tonic}}-dur',
  keyMinor: '{{tonic}}-moll',
  keyDorian: '{{tonic}} dorisk',
  keyLydian: '{{tonic}} lydisk',
  keyMixolydian: '{{tonic}} mixolydisk',
  keyChromatic: '{{tonic}} kromatisk',
  keyPhrygian: '{{tonic}} frygisk',
  keyLocrian: '{{tonic}} lokrisk',
  offPitch: {
    onPitch: 'Rätt ton',
    slight: 'Lite fel ton',
    noticeable: 'Märkbart fel ton',
    far: 'Ofta fel ton',
  },
  noteOffset: {
    onPitch: 'rätt ton',
    slightSharp: 'lite för högt',
    slightFlat: 'lite för lågt',
    sharp: 'för högt',
    flat: 'för lågt',
  },
  avgCentsOff: '{{cents}}¢ i snitt fel',
};
