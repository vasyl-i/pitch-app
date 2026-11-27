export const staff = {
  keyChange: {
    higher: 'A semitone higher',
    lower: 'A semitone lower',
    newKey: 'A new key',
  },
  prompt: {
    nowIn: 'Now in {{key}}',
    listenFirst: '{{change}} — listen first',
    listen: 'Listen to the example',
    follow: 'Follow the notes',
    accompanied: 'Sing with the accompaniment',
    match: 'Match each note as closely as possible',
    matchHeadphones: 'Match each note — headphones give a truer score',
    yourTurn: 'Your turn',
    looping: 'Looping — sing it again',
    solo: 'Sing without the guide',
  },
  header: {
    todaysPractice: "Today's practice",
    forRange: '{{shift}} for your range',
    wholeSong: 'Whole song',
  },
  /** under the live pitch dot when the voice is off the note */
  tip: {
    higher: 'Go a bit higher',
    lower: 'Go a bit lower',
  },
  /** the exercise's info screen, before it starts */
  intro: {
    listen: 'Listen to the example',
    stopListening: 'Stop',
  },
  /** before singing along, when no headphones are connected */
  headphones: {
    title: 'Put on your headphones',
    body: 'Without headphones, your microphone might pick up the music instead of your voice. Let’s make sure we hear you!',
    go: 'Let’s go',
  },
  /** the result as an Instagram-story image */
  share: {
    title: 'Share your result',
    action: 'Share',
    /** the system share sheet, for every other app */
    more: 'More',
    stability: 'Stability',
    notes: 'Notes on pitch',
    notesValue: '{{sung}} of {{total}}',
    percent: '{{value}}%',
    tagline: 'Training my voice, one note at a time',
  },
  /** the gear in the header and the sheet it opens */
  settings: 'Settings',
  /** right of the progress bar: how close the note being sung is, 100% on pitch */
  liveAccuracy: '{{value}}%',
  restart: 'Restart',
  skipPreview: 'Skip',
  /** on the piano roll: a greyed-out note only to listen to, before the next key */
  previewNote: 'Preview',
  /** on the piano roll, over the note sounding in the listen step */
  listenNote: 'Listen',
  howTo: {
    sovt: 'Keep the sound small and easy. This is a warm-up, not a performance.',
    warmup: 'Sing each note on the sound shown on it, at a comfortable volume. Move smoothly from note to note.',
    sustain: 'Breathe low and hold each note level, like a straight line.',
    melody: 'Sing the words or the sound shown on the notes. Follow the rhythm, and breathe between phrases.',
    cooldown: 'Sing softly and let the voice relax on the way down.',
    modes: 'Sing on the sound shown on the notes and listen for the notes that give the mode its colour.',
    scales: 'Sing on the sound shown on the notes. Take the unusual steps slowly until they feel familiar.',
    jazz: 'Sing on the sound shown on the notes. Hear each chord tone in your head before you sing it.',
    intervals: 'Hear the second note in your head before you leave the first one, then land on it without sliding.',
    chromatic: 'Keep every half step small and exact. Sing on the sound shown on the notes.',
    agility: 'Stay light and quick. Start slower if the notes blur together, then raise the speed.',
    belt: 'Support the sound from your ribs and keep the throat loose. Stop if anything feels tight.',
    harmony: 'Hold your own line and keep listening to yourself while the other part moves.',
  },
  /** header toggle: a light haptic tap on every beat */
  metronome: 'Metronome',
  noInputTitle: "We didn't hear any singing.",
  noInputBody: "Check your mic, then give it a try — you'll hear the melody first, then sing it.",
  singAgain: 'Sing again',
  singItAgain: 'Sing it again',
  /** results card between rounds of a scale or arpeggio: on to the next key */
  nextRound: 'Next round',
  couldNotStart: 'Could not start',
  transition: {
    title: 'Now it’s your turn!',
    firstNote: 'Here’s your first note — start from it.',
    singAlong: 'Sing along with the melody.',
  },
  summary: {
    listen: 'Listen to my take',
    stopListening: 'Stop',
    title: 'Phrase score',
    yourScore: 'Your score',
    share: 'Share result',
    metaDeviation: '{{cents}}¢ average off',
    metaRhythm: '{{rhythm}}% rhythm',
    comparisonTitle: 'Assisted vs. independent',
    comparisonWell: 'You held up well on your own this time — see the full accuracy, stability and rhythm breakdown with Premium.',
    comparisonSlipped: 'Premium shows exactly where the guide was carrying you — accuracy, stability and rhythm, side by side.',
    unlockComparison: 'Unlock comparison →',
  },
  level: {
    newbie: 'Newbie',
    newbieLine: 'Seems like you’re just getting started',
    risingStar: 'Rising Star',
    risingStarLine: 'Seems like you’ve got some experience',
    headliner: 'Headliner',
    headlinerLine: 'Seems like you’ve been singing for years',
    save: 'Save my level',
  },
} as const;

export const pitch = {
  flat: 'flat',
  sharp: 'sharp',
  inTune: 'in tune',
  confidence: 'Confidence',
  hz: '{{value}} Hz',
  hzLower: '{{value}} hz',
} as const;
