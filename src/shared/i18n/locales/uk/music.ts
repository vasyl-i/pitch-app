import type { LocaleShape } from '../../types';
import type { music as en } from '../en/music';

export const music: LocaleShape<typeof en> = {
  keyMajor: '{{tonic}} мажор',
  keyMinor: '{{tonic}} мінор',
  keyDorian: '{{tonic}} дорійський',
  keyLydian: '{{tonic}} лідійський',
  keyMixolydian: '{{tonic}} міксолідійський',
  keyChromatic: '{{tonic}} хроматика',
  keyPhrygian: '{{tonic}} фригійський',
  keyLocrian: '{{tonic}} локрійський',
  offPitch: {
    onPitch: 'Точно в ноту',
    slight: 'Трохи неточно',
    noticeable: 'Помітно неточно',
    far: 'Часто повз ноту',
  },
  noteOffset: {
    onPitch: 'точно',
    slightSharp: 'трохи вище',
    slightFlat: 'трохи нижче',
    sharp: 'вище',
    flat: 'нижче',
  },
  avgCentsOff: 'у середньому відхилення {{cents}}¢',
};
