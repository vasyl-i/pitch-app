import type { LocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: LocaleShape<typeof en> = {
  keyMajor: '{{tonic}}-dur',
  keyMinor: '{{tonic}}-moll',
  keyDorian: '{{tonic}} dorycki',
  keyLydian: '{{tonic}} lidyjski',
  keyMixolydian: '{{tonic}} miksolidyjski',
  keyChromatic: '{{tonic}} chromatyczny',
  keyPhrygian: '{{tonic}} frygijski',
  keyLocrian: '{{tonic}} lokrycki',
  offPitch: {
    onPitch: 'Dokładnie w dźwięk',
    slight: 'Lekko obok dźwięku',
    noticeable: 'Wyraźnie obok dźwięku',
    far: 'Często obok dźwięku',
  },
  noteOffset: {
    onPitch: 'w dźwięk',
    slightSharp: 'trochę za wysoko',
    slightFlat: 'trochę za nisko',
    sharp: 'za wysoko',
    flat: 'za nisko',
  },
  avgCentsOff: 'średnio {{cents}}¢ obok',
};
