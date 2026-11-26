export const exercises = {
  subtitle: 'Practice any exercise freely, at your own pace.',
  best: 'best {{score}}',
  speedA11y: 'Speed {{bpm}} beats per minute',
  bpm: '{{bpm}} bpm',
  /** caption over the bare-number speed chips on the practice screen */
  speedCaption: 'Speed, bpm',
  keysA11y: 'Keys {{direction}}',
  lowToHigh: 'Low to high',
  highToLow: 'High to low',
  /** library row button: sing the song from start to end, not just its verse */
  wholeSong: 'Whole song',
  wholeSongA11y: 'Sing the whole song',
  premium: {
    subtitle: 'Get unlimited access to exercises',
    unlock: 'Unlock',
  },
  /** a row's ⋮ menu */
  menu: {
    label: 'More options',
    addToToday: 'Add to today’s practice',
    about: 'About exercise',
    added: 'Added to today’s practice',
    addedBody: 'Just for today — your plan stays the same.',
    alreadyAdded: 'Already in today’s practice',
  },
} as const;
