import type { SimpleLocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: SimpleLocaleShape<typeof en> = {
  keyMajor: '{{tonic}} mayor',
  keyMinor: '{{tonic}} minor',
  keyDorian: '{{tonic}} dorian',
  keyLydian: '{{tonic}} lydian',
  keyMixolydian: '{{tonic}} mixolydian',
  keyChromatic: '{{tonic}} kromatik',
  keyPhrygian: '{{tonic}} phrygian',
  keyLocrian: '{{tonic}} locrian',
  offPitch: {
    onPitch: 'Tepat nada',
    slight: 'Sedikit meleset',
    noticeable: 'Cukup meleset',
    far: 'Sering meleset',
  },
  noteOffset: {
    onPitch: 'tepat nada',
    slightSharp: 'agak tinggi',
    slightFlat: 'agak rendah',
    sharp: 'tinggi',
    flat: 'rendah',
  },
  avgCentsOff: 'rata-rata meleset {{cents}}¢',
};
