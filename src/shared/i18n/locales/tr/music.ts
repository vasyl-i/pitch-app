import type { SimpleLocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: SimpleLocaleShape<typeof en> = {
  keyMajor: '{{tonic}} majör',
  keyMinor: '{{tonic}} minör',
  keyDorian: '{{tonic}} dorian',
  keyLydian: '{{tonic}} lidya',
  keyMixolydian: '{{tonic}} miksolidya',
  keyChromatic: '{{tonic}} kromatik',
  keyPhrygian: '{{tonic}} frigya',
  keyLocrian: '{{tonic}} lokriyen',
  offPitch: {
    onPitch: 'Tam perdesinde',
    slight: 'Biraz perde dışı',
    noticeable: 'Belirgin perde dışı',
    far: 'Sık sık perde dışı',
  },
  noteOffset: {
    onPitch: 'perdesinde',
    slightSharp: 'biraz tiz',
    slightFlat: 'biraz pes',
    sharp: 'tiz',
    flat: 'pes',
  },
  avgCentsOff: 'ortalama {{cents}}¢ sapma',
};
