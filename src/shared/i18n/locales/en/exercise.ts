export const exercise = {
  difficulty: {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
  },
  verdict: {
    perfect: 'Perfect',
    sharp: 'Slightly sharp',
    flat: 'Slightly flat',
    wrong: 'Wrong note',
    missed: 'Missed',
  },
  rangeRun: {
    title: '{{title}}: up and back',
    source: 'Through your range and back down',
  },
  comparison: {
    improved: 'Excellent! You sang even better without the guide.',
    held: 'Great job! You’re almost ready to sing it independently.',
    dropped: 'Nice work! Practice with the accompaniment a few more times.',
  },
} as const;
