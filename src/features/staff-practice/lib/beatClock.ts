/**
 * Keeps a metronome lined up with a run, free of React and native modules so
 * it can be tested on its own.
 *
 * The beats themselves are timed natively (see `haptic-tick`): JS timers fire
 * on display frames and wait behind whatever else the JS thread is doing, tens
 * of ms either way. All that happens here is working out, from the playhead a
 * run publishes, when beat zero falls, and saying so again only when that
 * changes: a restart, a new stage, another speed.
 */

/** the playhead and stage, as the staff store publishes them */
export interface BeatClockState {
  status: string;
  /** phrase time, seconds */
  position: number;
  /** epoch ms the position was stamped at; 0 before any playback */
  positionUpdatedAt: number;
}

export interface BeatClockStore {
  getState(): BeatClockState;
  subscribe(listener: (state: BeatClockState, prev: BeatClockState) => void): () => void;
}

/** what plays the beats */
export interface BeatPlayer {
  /** beat zero's tap is sent at `zeroAtMs` (epoch), the others `intervalMs` apart before and after it */
  start(zeroAtMs: number, intervalMs: number): void;
  stop(): void;
}

/**
 * Aim each tap this far ahead of its beat: the call crosses to the vibrator
 * service and the actuator spins up before it is felt, so a tap sent on the
 * beat lands late — and the singer, following it, sings late.
 */
export const HAPTIC_LEAD_MS = 10;
/** beat zero found this much later than thought is a real change, not a late stamp */
const LATER_MS = 40;
/** …and this much earlier is a better estimate: a stamp can only ever be late */
const EARLIER_MS = 4;

/**
 * Run `player` on the beat while `ticking(status)` holds; returns a stopper.
 *
 * @param bpm  the exercise's authored tempo — its notes are timed in beats of it
 * @param rate the playback speed; phrase time runs this many times real time
 */
export function startBeatClock({
  bpm,
  rate,
  store,
  ticking,
  player,
}: {
  bpm: number;
  rate: number;
  store: BeatClockStore;
  ticking: (status: string) => boolean;
  player: BeatPlayer;
}): () => void {
  if (bpm <= 0 || rate <= 0) return () => {};
  const intervalMs = 60_000 / bpm / rate;
  /** where beat zero's tap is, as last told to the player; null while it is stopped */
  let zeroAt: number | null = null;

  const stop = () => {
    if (zeroAt === null) return;
    zeroAt = null;
    player.stop();
  };

  const sync = ({ status, position, positionUpdatedAt }: BeatClockState) => {
    if (!positionUpdatedAt || !ticking(status)) return stop();
    const found = positionUpdatedAt - (position / rate) * 1000 - HAPTIC_LEAD_MS;
    if (zeroAt !== null && found - zeroAt < LATER_MS && zeroAt - found < EARLIER_MS) return;
    zeroAt = found;
    player.start(found, intervalMs);
  };

  const unsubscribe = store.subscribe((state, prev) => {
    if (state.status !== prev.status || state.positionUpdatedAt !== prev.positionUpdatedAt) sync(state);
  });
  sync(store.getState());

  return () => {
    unsubscribe();
    stop();
  };
}
