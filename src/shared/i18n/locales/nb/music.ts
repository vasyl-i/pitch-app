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
    onPitch: 'Midt i blinken',
    slight: 'Litt ved siden av',
    noticeable: 'Merkbart ved siden av',
    far: 'Ofte ved siden av',
  },
  noteOffset: {
    onPitch: 'ren',
    slightSharp: 'litt for høy',
    slightFlat: 'litt for lav',
    sharp: 'for høy',
    flat: 'for lav',
  },
  avgCentsOff: '{{cents}}¢ avvik i snitt',
};
