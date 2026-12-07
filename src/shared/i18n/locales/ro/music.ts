import type { FewLocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: FewLocaleShape<typeof en> = {
  keyMajor: '{{tonic}} major',
  keyMinor: '{{tonic}} minor',
  keyDorian: '{{tonic}} dorian',
  keyLydian: '{{tonic}} lidian',
  keyMixolydian: '{{tonic}} mixolidian',
  keyChromatic: '{{tonic}} cromatic',
  keyPhrygian: '{{tonic}} frigian',
  keyLocrian: '{{tonic}} locrian',
  offPitch: {
    onPitch: 'Exact în ton',
    slight: 'Ușor în afara tonului',
    noticeable: 'Vizibil în afara tonului',
    far: 'Des în afara tonului',
  },
  noteOffset: {
    onPitch: 'în ton',
    slightSharp: 'puțin sus',
    slightFlat: 'puțin jos',
    sharp: 'sus',
    flat: 'jos',
  },
  avgCentsOff: '{{cents}}¢ abatere medie',
};
