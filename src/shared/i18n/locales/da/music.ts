import type { SimpleLocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: SimpleLocaleShape<typeof en> = {
  keyMajor: '{{tonic}}-dur',
  keyMinor: '{{tonic}}-mol',
  keyDorian: '{{tonic}} dorisk',
  keyLydian: '{{tonic}} lydisk',
  keyMixolydian: '{{tonic}} mixolydisk',
  keyChromatic: '{{tonic}} kromatisk',
  keyPhrygian: '{{tonic}} frygisk',
  keyLocrian: '{{tonic}} lokrisk',
  offPitch: {
    onPitch: 'Lige på tonen',
    slight: 'Lidt ved siden af',
    noticeable: 'Tydeligt ved siden af',
    far: 'Ofte ved siden af',
  },
  noteOffset: {
    onPitch: 'ren',
    slightSharp: 'lidt for høj',
    slightFlat: 'lidt for lav',
    sharp: 'for høj',
    flat: 'for lav',
  },
  avgCentsOff: '{{cents}}¢ ved siden af i snit',
};
