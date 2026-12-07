import type { SimpleLocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: SimpleLocaleShape<typeof en> = {
  keyMajor: '{{tonic}}-Dur',
  keyMinor: '{{tonic}}-Moll',
  keyDorian: '{{tonic}}-Dorisch',
  keyLydian: '{{tonic}}-Lydisch',
  keyMixolydian: '{{tonic}}-Mixolydisch',
  keyChromatic: '{{tonic}}-Chromatisch',
  keyPhrygian: '{{tonic}}-Phrygisch',
  keyLocrian: '{{tonic}}-Lokrisch',
  offPitch: {
    onPitch: 'Genau auf dem Ton',
    slight: 'Leicht daneben',
    noticeable: 'Deutlich daneben',
    far: 'Oft daneben',
  },
  noteOffset: {
    onPitch: 'sauber',
    slightSharp: 'etwas zu hoch',
    slightFlat: 'etwas zu tief',
    sharp: 'zu hoch',
    flat: 'zu tief',
  },
  avgCentsOff: 'Ø {{cents}}¢ daneben',
};
