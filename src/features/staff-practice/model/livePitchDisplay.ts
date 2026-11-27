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
import { scheduleOnUI } from 'react-native-worklets';
import { createNoteStabilizer } from '@/shared/lib/noteStabilizer';
import { CLOSE_CENTS, guideColorForCents } from '@/shared/lib/music';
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
/**
 * How close the note being sung is to the target, 0-100: 100 minus the cents
 * off, so ±50¢ (halfway to the next note) reads 50 and a whole semitone 0.
 * NaN without a target or while silent.
 */
export const liveAccuracy = makeMutable(NaN);
/** the deviation's colour: green close to the note, blue otherwise (see guideColorForCents) */
export const centsColor = makeMutable(guideColorForCents(null));
/** a nudge under the live dot ("Go a bit higher"); '' when close, silent or without a target */
export const tipText = makeMutable('');
/**
 * The stage's sung samples, for the canvas to draw on the UI thread (see
 * useLiveTrailPaths). The list lives there: each update sends only the new
 * samples, appended in order, so none is lost however late the UI thread gets
 * to them. `epoch` moves on a clear.
 */
export const liveTrail = makeMutable<LiveTrailFeed>({ epoch: -1, samples: [] });
let trailEpoch = 0;

/** `flat`: t, midi, cents of each new sample in turn (cents NaN for none), cheap to send */
function appendTrail(epoch: number, flat: number[]) {
  'worklet';
  const feed = liveTrail.value;
  // a straggler from before a clear
  if (epoch < feed.epoch) return;
  const samples = epoch === feed.epoch ? feed.samples : [];
  for (let i = 0; i < flat.length; i += 3) {
    samples.push({ t: flat[i], midi: flat[i + 1], cents: Number.isNaN(flat[i + 2]) ? null : flat[i + 2] });
  }
  // the same list in a new feed, so whoever follows it sees the change
  liveTrail.value = { epoch, samples };
}

function resetTrail(epoch: number) {
  'worklet';
  liveTrail.value = { epoch, samples: [] };
}

/** the samples sung since the last call */
export function publishTrail(fresh: readonly SungSample[]) {
  if (fresh.length === 0) return;
  const flat: number[] = [];
  for (const s of fresh) flat.push(s.t, s.midi, s.cents ?? NaN);
  scheduleOnUI(appendTrail, trailEpoch, flat);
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

/** what each value was last set to: reading it back off the shared value would block this thread on the UI one */
const lastPut = new Map<object, unknown>();

/** write only on change — every write is a hop to the UI thread */
function put<T>(sv: { value: T }, next: T) {
  if (lastPut.has(sv) && Object.is(lastPut.get(sv), next)) return;
  lastPut.set(sv, next);
  sv.value = next;
}

export function publishLivePitch(midi: number | null, cents: number | null) {
  put(liveMidi, midi ?? NaN);
  const note = stabilizer.push(midi);
  put(shownNote, note ?? -1);
  put(shownNoteText, note === null ? '—' : noteName(note));
  put(centsText, cents === null ? '' : `${cents > 0 ? '+' : ''}${Math.round(cents)}¢`);
  put(liveAccuracy, cents === null ? NaN : Math.max(0, 100 - Math.round(Math.abs(cents))));
  put(centsColor, guideColorForCents(cents));
  tip = nextTip(cents);
  put(tipText, tip === 'higher' ? t('staff.tip.higher') : tip === 'lower' ? t('staff.tip.lower') : '');
}

export function clearLivePitch() {
  stabilizer.reset();
  tip = null;
  publishLivePitch(null, null);
  trailEpoch += 1;
  scheduleOnUI(resetTrail, trailEpoch);
}
