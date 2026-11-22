export const music = {
  keyMajor: '{{tonic}} major',
  keyMinor: '{{tonic}} minor',
  keyDorian: '{{tonic}} dorian',
  keyLydian: '{{tonic}} lydian',
  keyMixolydian: '{{tonic}} mixolydian',
  keyChromatic: '{{tonic}} chromatic',
  keyPhrygian: '{{tonic}} phrygian',
  keyLocrian: '{{tonic}} locrian',
  /** how far off pitch, in words: the free tier never sees cents */
  offPitch: {
    onPitch: 'Right on pitch',
    slight: 'Slightly off pitch',
    noticeable: 'Noticeably off pitch',
    far: 'Often off pitch',
  },
  /** one note's offset, in words */
  noteOffset: {
    onPitch: 'on pitch',
    slightSharp: 'a little sharp',
    slightFlat: 'a little flat',
    sharp: 'sharp',
    flat: 'flat',
  },
  /** the exact figure, for Premium */
  avgCentsOff: '{{cents}}¢ average off',
} as const;
