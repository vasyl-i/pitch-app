import type { LocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: LocaleShape<typeof en> = {
  keyMajor: '{{tonic}} dur',
  keyMinor: '{{tonic}} moll',
  keyDorian: '{{tonic}} dórská',
  keyLydian: '{{tonic}} lydická',
  keyMixolydian: '{{tonic}} mixolydická',
  keyChromatic: '{{tonic}} chromatická',
  keyPhrygian: '{{tonic}} frygická',
  keyLocrian: '{{tonic}} lokrická',
  offPitch: {
    onPitch: 'Přesně v tónu',
    slight: 'Mírně mimo tón',
    noticeable: 'Znatelně mimo tón',
    far: 'Často mimo tón',
  },
  noteOffset: {
    onPitch: 'v tónu',
    slightSharp: 'trochu vysoko',
    slightFlat: 'trochu nízko',
    sharp: 'vysoko',
    flat: 'nízko',
  },
  avgCentsOff: 'průměrně o {{cents}}¢ vedle',
};
