/**
 * The live pitch as the screen shows it, in Reanimated shared values: the
 * readout, the keyboard's sung key and the canvas's live dot read these on the
 * UI thread, so ~30 pitch updates a second cause no React render at all.
 *
 * Everything is formatted here, on the JS side, and each value is written only
 * when it changes — the note name and colour change a few times a second, not
 * thirty. Display only: nothing here is ever read back into grading.
 */
import { makeMutable } from 'react-native-reanimated';
import { createNoteStabilizer } from '@/shared/lib/noteStabilizer';
import { CLOSE_CENTS, guideColorForCents, midiToFreq } from '@/shared/lib/music';
import { noteName } from '@/shared/lib/staff';
import { t } from '@/shared/i18n';
import type { LiveTrailFeed } from '@/features/pitch-visualization';
import type { SungSample } from './staffStore';

/** raw sung pitch; NaN while silent */
export const liveMidi = makeMutable(NaN);
/** the note held steady through small excursions (see noteStabilizer); -1 while silent */
export const shownNote = makeMutable(-1);
/** `shownNote`'s name, '—' while silent */
export const shownNoteText = makeMutable('—');
/** signed deviation from the target, e.g. '+12¢'; '' without a target */
export const centsText = makeMutable('');
/** the deviation's colour: green close to the note, blue otherwise (see guideColorForCents) */
export const centsColor = makeMutable(guideColorForCents(null));
/** a nudge under the live dot ("Go a bit higher"); '' when close, silent or without a target */
export const tipText = makeMutable('');
/** e.g. '220 Hz'; '' while silent */
export const hzText = makeMutable('');
/**
 * The newest trail samples, for the canvas to append on the UI thread (see
 * useLiveTrailPaths): only a tail, so a write stays small, and long enough
 * that a UI frame or two missed loses nothing. `epoch` moves on a clear.
 */
export const liveTrail = makeMutable<LiveTrailFeed>({ epoch: 0, samples: [] });
/** ~0.5-0.8 s of frames */
const TRAIL_TAIL = 24;
let trailEpoch = 0;
/** the newest sample's time last written: nothing new, no write */
let publishedT = -Infinity;

export function publishTrail(trail: readonly SungSample[]) {
  const last = trail[trail.length - 1];
  if (!last || last.t === publishedT) return;
  publishedT = last.t;
  liveTrail.value = { epoch: trailEpoch, samples: trail.slice(-TRAIL_TAIL) };
}

const stabilizer = createNoteStabilizer();

/** a tip appears this far past the green line and goes once back inside it, so it never flickers on the edge */
const TIP_HYSTERESIS_CENTS = 8;
let tip: 'higher' | 'lower' | null = null;

function nextTip(cents: number | null): typeof tip {
  if (cents === null) return null;
  const a = Math.abs(cents);
  if (a <= CLOSE_CENTS) return null;
  if (a > CLOSE_CENTS + TIP_HYSTERESIS_CENTS || tip !== null) return cents < 0 ? 'higher' : 'lower';
  return null;
}

/** write only on change — every write is a hop to the UI thread */
function put<T>(sv: { value: T }, next: T) {
  if (sv.value !== next) sv.value = next;
}

export function publishLivePitch(midi: number | null, cents: number | null) {
  put(liveMidi, midi ?? NaN);
  const note = stabilizer.push(midi);
  put(shownNote, note ?? -1);
  put(shownNoteText, note === null ? '—' : noteName(note));
  put(centsText, cents === null ? '' : `${cents > 0 ? '+' : ''}${Math.round(cents)}¢`);
  put(centsColor, guideColorForCents(cents));
  tip = nextTip(cents);
  put(tipText, tip === 'higher' ? t('staff.tip.higher') : tip === 'lower' ? t('staff.tip.lower') : '');
  put(hzText, midi === null ? '' : t('pitch.hz', { value: Math.round(midiToFreq(midi)) }));
}

export function clearLivePitch() {
  stabilizer.reset();
  tip = null;
  publishLivePitch(null, null);
  trailEpoch += 1;
  publishedT = -Infinity;
  liveTrail.value = { epoch: trailEpoch, samples: [] };
}
