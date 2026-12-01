/**
 * Microphone → pitch pipeline, framework-agnostic (no React imports).
 *
 * Wraps react-native-audio-api's AudioRecorder and delegates DSP to the
 * native C core (modules/pitch-native): FIR decimation (44.1kHz → 11025Hz),
 * sliding analysis window, and YIN pitch detection — all off the JS thread.
 *
 * Consumers throttle UI updates themselves; this emits at full cadence so a
 * future scoring feature can use every frame.
 */
import { AudioManager, AudioRecorder } from 'react-native-audio-api';
import { NativePitchProcessor, type NativeVoiceGate } from '../../../../modules/pitch-native/src';
import { DIAGNOSTICS_AVAILABLE, recordFrame } from './diagnostics';
import { captureTakeChunk } from './takeRecorder';
import { hissFeatures, type HissFeatures } from './hiss';

export interface PitchFrame {
  frequency: number | null;
  rms: number;
  /** periodicity confidence, 0..1 — see YinResult */
  clarity: number;
  /** true if any sample in this frame's raw audio hit the ceiling (distortion/scream) */
  clipped: boolean;
  /** capture timestamp, seconds since recording start */
  when: number;
  /** the voice gate's verdict, when the consumer handed the engine its gate */
  voiced?: boolean;
  /** how much this chunk sounds like a "sss", when the consumer asked for it (`hissFeatures`) */
  hiss?: HissFeatures;
}

export type PitchEngineStatus = 'idle' | 'running' | 'interrupted';

const SAMPLE_RATE = 44100;
const HOP = 512; // frames per audio callback (~12ms — halves detection latency)

export class MicPermissionError extends Error {
  constructor(status: string) {
    super(`Microphone permission ${status}`);
    this.name = 'MicPermissionError';
  }
}

export interface PitchEngine {
  start(): Promise<void>;
  stop(): Promise<void>;
  readonly status: PitchEngineStatus;
}

export interface PitchEngineOptions {
  /**
   * 'voiceChat' enables the OS echo canceller. Its speech-tuned processing
   * audibly mangles sustained sung tones, so 'measurement' is the default and
   * the right choice for every current feature.
   *
   * This is deliberately *not* how reference audio is kept out of the pitch
   * detector — echo cancellation is a best-effort acoustic subtraction, and
   * trading real damage to the singer's own signal for a partial defence is a
   * bad bargain. Separation is enforced exactly instead, by
   * `lib/referenceGate`. Reach for 'voiceChat' only for a genuinely
   * simultaneous sing-along over a continuous backing track, where temporal
   * separation isn't available.
   */
  iosMode?: 'measurement' | 'voiceChat';
  /**
   * The OS suspended (phone call, Siri, alarm) or restored audio input.
   * `shouldResume` mirrors the system hint for whether playback/capture is
   * expected to continue automatically; the engine reactivates the session
   * itself on 'ended' either way, but a caller may still want to show its own
   * "we're back" affordance only when the OS agrees.
   */
  onInterruption?: (phase: 'began' | 'ended', shouldResume: boolean) => void;
  /** the native recorder reported an error (e.g. route lost mid-capture) */
  onError?: (message: string) => void;
  /**
   * A voice gate to run inside the same native call as detection, instead of
   * the consumer calling it once or twice more per frame. `confirming()` says
   * whether a voiced frame should also teach the gate its pitch right now.
   */
  voiceGate?: { gate: NativeVoiceGate; confirming(): boolean };
  /**
   * The singer is on a semi-occluded sound — lip trill, hum, straw (the
   * `sovt` exercises). A window plain YIN finds no period in is always
   * levelled and retried; this lets that retry accept a shallower dip, which
   * a breathy lip trill needs. Off for ordinary singing until it has been
   * checked against real room noise and speaker bleed. See yin.ts
   * FALLBACK_THRESHOLD_OCCLUDED.
   */
  occludedVoicing?: boolean;
  /**
   * Also measure each raw chunk for hiss (the breath exercise's "sss"). It
   * runs on the capture-rate audio before decimation, which is where a hiss's
   * energy is, and costs two O(n) passes per callback.
   */
  hissFeatures?: boolean;
  /**
   * Whether this frame will reach the consumer at all. A frame that won't is
   * still analysed (the detector's window must stay continuous) but is neither
   * gated nor delivered, so the gate never learns from audio the consumer
   * never sees. Set by the mic broker.
   */
  admitFrame?: () => boolean;
}

export function createPitchEngine(
  onFrame: (frame: PitchFrame) => void,
  options: PitchEngineOptions = {}
): PitchEngine {
  let recorder: AudioRecorder | null = null;
  let processor: NativePitchProcessor | null = null;
  let status: PitchEngineStatus = 'idle';
  let subscriptions: { remove(): void }[] = [];
  /**
   * Whether *this* engine is the one holding the audio session active. The
   * session is process-wide, so an engine that no longer owns it must never
   * deactivate it — doing so deafens whichever recorder is live now.
   */
  let holdsSession = false;

  async function start() {
    if (status === 'running') return;
    try {
      await startInner();
    } catch (err) {
      // A start that fails part-way (recorder.start() rejecting, session
      // activation failing) must not leave a half-built recorder alive: the
      // broker drops this engine without stopping it, so whatever is left
      // here would leak and be freed by the GC under a running callback.
      await stop().catch(() => {});
      throw err;
    }
  }

  async function startInner() {
    const permission = await AudioManager.requestRecordingPermissions();
    if (permission !== 'Granted') throw new MicPermissionError(permission);

    AudioManager.setAudioSessionOptions({
      iosCategory: 'playAndRecord',
      iosMode: options.iosMode ?? 'measurement',
      // A2DP keeps Bluetooth headphones as the output while the phone's own
      // mic records. HFP is deliberately left out: it would switch to the
      // headset mic and drop both directions to telephone quality.
      iosOptions: ['defaultToSpeaker', 'allowBluetoothA2DP'],
      iosAllowHaptics: true,
    });
    await AudioManager.setAudioSessionActivity(true);
    holdsSession = true;
    AudioManager.observeAudioInterruptions(true);

    const interruptionSub = AudioManager.addSystemEventListener('interruption', (event) => {
      if (event.type === 'began') {
        status = 'interrupted';
        options.onInterruption?.('began', event.shouldResume);
        return;
      }
      // the OS deactivates the session on interruption; reclaim it so
      // frames resume flowing without the caller having to restart
      AudioManager.setAudioSessionActivity(true)
        .then(() => {
          if (status === 'interrupted') status = 'running';
        })
        .catch(() => {
          // hardware may still be held by another app (e.g. an active call)
          // — leave status as 'interrupted' so the caller keeps showing its
          // recovery UI instead of assuming we're live
        });
      options.onInterruption?.('ended', event.shouldResume);
    });
    if (interruptionSub) subscriptions.push(interruptionSub);

    recorder = new AudioRecorder();
    recorder.onError((event) => options.onError?.(event.message));
    processor = new NativePitchProcessor();
    if (options.occludedVoicing) processor.setOccluded(true);

    recorder.onAudioReady({ sampleRate: SAMPLE_RATE, bufferLength: HOP, channelCount: 1 }, (event) => {
      // `DIAGNOSTICS_AVAILABLE` folds to false in release, so the minifier
      // drops this timer and the record call below entirely — the production
      // path pays nothing, not even a branch on an enabled flag.
      const startedAt = DIAGNOSTICS_AVAILABLE ? Date.now() : 0;
      const chunk = event.buffer.getChannelData(0);
      const sr = event.buffer.sampleRate || SAMPLE_RATE;

      const admitted = options.admitFrame?.() ?? true;
      // the listen-back take: only audio the consumer is graded on, never
      // frames that may hold the app's own playback. A no-op unless a take
      // is being recorded; copied here, before the buffer is reused.
      if (admitted) captureTakeChunk(chunk, sr);
      const gate = admitted ? options.voiceGate : undefined;
      // handed to C in place — detection and the voice gate in one native
      // call, no copy, no conversion (~85 times a second)
      if (!processor) return; // a callback that was queued before stop()
      const result = processor.processSamples(
        chunk,
        sr,
        gate && { gate: gate.gate, nowMs: Date.now(), confirm: gate.confirming() },
      );
      if (!result) return;

      const { frequency, rms, clarity, clipped, voiced } = result;

      if (DIAGNOSTICS_AVAILABLE) {
        const now = Date.now();
        recordFrame({
          timestamp: now,
          audioTime: event.when,
          rawFrequency: frequency,
          confidence: clarity,
          rms,
          clipped,
          processingMs: now - startedAt,
          latencyMs: null,
        });
      }

      if (!admitted) return;
      onFrame({
        frequency,
        rms,
        clarity,
        clipped,
        when: event.when,
        voiced,
        ...(options.hissFeatures && { hiss: hissFeatures(chunk) }),
      });
    });

    await recorder.start();
    status = 'running';
  }

  async function stop() {
    for (const sub of subscriptions) sub.remove();
    subscriptions = [];
    // Detach the references first so a stop that throws still leaves nothing
    // behind. A recorder dropped without a completed stop() is later freed
    // by the GC while Android's AudioRecord callback thread may still be
    // running, which is a native use-after-free (SIGSEGV in libaudioclient).
    const rec = recorder;
    recorder = null;
    if (rec) {
      rec.clearOnAudioReady();
      rec.clearOnError();
      try {
        await rec.stop();
      } catch {
        // already stopped or never started; nothing more to release
      }
    }
    // destroyed only after the recorder has stopped, so no callback can
    // still be using it
    const proc = processor;
    processor = null;
    proc?.destroy();
    // Only the engine that activated the session may deactivate it, and only
    // once. A stopped engine can be stopped again — the broker pre-empts an
    // incumbent, and that incumbent's owner then releases its own (now stale)
    // lease — and without this guard the second stop tears the shared session
    // out from under the recorder that replaced it. Playback survives that,
    // because it runs on the AudioContext, so the failure looks like a mic
    // that silently stopped existing.
    if (holdsSession) {
      holdsSession = false;
      await AudioManager.setAudioSessionActivity(false).catch(() => {
        // deactivation can fail if another session grabbed the hardware; ignore
      });
    }
    status = 'idle';
  }

  return {
    start,
    stop,
    get status() {
      return status;
    },
  };
}
