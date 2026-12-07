import type { ManyLocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: ManyLocaleShape<typeof en> = {
  keyMajor: '{{tonic}} maggiore',
  keyMinor: '{{tonic}} minore',
  keyDorian: '{{tonic}} dorico',
  keyLydian: '{{tonic}} lidio',
  keyMixolydian: '{{tonic}} misolidio',
  keyChromatic: '{{tonic}} cromatico',
  keyPhrygian: '{{tonic}} frigio',
  keyLocrian: '{{tonic}} locrio',
  offPitch: {
    onPitch: 'Intonazione perfetta',
    slight: 'Leggermente fuori tono',
    noticeable: 'Chiaramente fuori tono',
    far: 'Spesso fuori tono',
  },
  noteOffset: {
    onPitch: 'in tono',
    slightSharp: 'un po’ crescente',
    slightFlat: 'un po’ calante',
    sharp: 'crescente',
    flat: 'calante',
  },
  avgCentsOff: '{{cents}}¢ di scarto medio',
};
