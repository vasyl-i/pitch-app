import CoreHaptics
import ExpoModulesCore

/**
 * The metronome's tap, on Core Haptics rather than UIFeedbackGenerator.
 *
 * expo-haptics builds a fresh generator per call and plays it on the main
 * queue — the thread that also draws the pitch canvas — so taps arrive late
 * or not at all mid-run. Here one engine is kept running for the whole run
 * and a ready-made player is restarted on a private queue: no main thread,
 * no per-tap setup.
 *
 * The beats are timed here too: JS says once where beat zero falls and how far
 * apart beats are, and a busy JS thread can't make a tap late after that.
 */
public class HapticTickModule: Module {
  private let queue = DispatchQueue(label: "app.pitchcoach.haptic-tick", qos: .userInteractive)
  private var engine: CHHapticEngine?
  private var player: CHHapticPatternPlayer?
  /** a run wants the engine; restart it if the system resets it */
  private var wanted = false

  // the running beats, on `queue` only
  private var timer: DispatchSourceTimer?
  /** uptime (seconds) the tap of beat zero is sent at */
  private var zeroAt = 0.0
  /** seconds between beats; 0 when none are running */
  private var interval = 0.0
  private var beat = 0.0
  /** a beat this little past still taps */
  private static let late = 0.04
  /** faster than any exercise; a guard against a runaway loop */
  private static let minInterval = 0.1

  /** iPhone 8 and later; never iPad, never the simulator */
  private static let supported = CHHapticEngine.capabilitiesForHardware().supportsHaptics

  public func definition() -> ModuleDefinition {
    Name("HapticTick")

    Function("isSupported") { () -> Bool in
      Self.supported
    }

    Function("prepare") {
      self.queue.async {
        self.wanted = true
        self.startEngine()
      }
    }

    Function("release") {
      self.queue.async {
        self.wanted = false
        self.stopBeats()
        self.player = nil
        self.engine?.stop(completionHandler: nil)
        self.engine = nil
      }
    }

    // `zeroAtMs`: epoch ms beat zero's tap is sent at (it may be long past, or
    // ahead with earlier beats counting in). Replaces any beats already running.
    Function("startBeats") { (zeroAtMs: Double, intervalMs: Double) in
      // both clocks read together: epoch to say it in, uptime to run on
      let zero = ProcessInfo.processInfo.systemUptime + zeroAtMs / 1000 - Date().timeIntervalSince1970
      self.queue.async {
        self.startBeats(zero: zero, interval: intervalMs / 1000)
      }
    }

    Function("stopBeats") {
      self.queue.async {
        self.stopBeats()
      }
    }

    OnDestroy {
      self.queue.async {
        self.stopBeats()
        self.player = nil
        self.engine?.stop(completionHandler: nil)
        self.engine = nil
      }
    }
  }

  /** on `queue` only */
  private func tap() {
    if player == nil { startEngine() }
    try? player?.start(atTime: CHHapticTimeImmediate)
  }

  /** on `queue` only */
  private func startBeats(zero: Double, interval: Double) {
    guard interval >= Self.minInterval else { return }
    let now = ProcessInfo.processInfo.systemUptime
    // the first beat still to come, or so little past that it isn't worth missing
    var next = ((now - Self.late - zero) / interval).rounded(.up)
    // a re-sync mid-beat: don't tap again the one just tapped
    if self.interval > 0 {
      let lastTap = zeroAt + (beat - 1) * self.interval
      if zero + next * interval - lastTap < interval / 2 { next += 1 }
    }
    zeroAt = zero
    self.interval = interval
    beat = next
    scheduleBeat()
  }

  /** on `queue` only; every beat off the same zero, so no error builds up from one to the next */
  private func scheduleBeat() {
    timer?.cancel()
    let timer = DispatchSource.makeTimerSource(flags: .strict, queue: queue)
    let wait = zeroAt + beat * interval - ProcessInfo.processInfo.systemUptime
    timer.schedule(deadline: .now() + max(0, wait), leeway: .nanoseconds(0))
    timer.setEventHandler { [weak self] in
      guard let self else { return }
      // suspended in the background for a while: skip what was missed rather than tap it all at once
      let behind = ProcessInfo.processInfo.systemUptime - (self.zeroAt + self.beat * self.interval)
      if behind < self.interval / 2 {
        self.tap()
        self.beat += 1
      } else {
        self.beat += (behind / self.interval).rounded(.up)
      }
      self.scheduleBeat()
    }
    self.timer = timer
    timer.resume()
  }

  /** on `queue` only */
  private func stopBeats() {
    timer?.cancel()
    timer = nil
    interval = 0
  }

  /** on `queue` only */
  private func startEngine() {
    guard Self.supported, engine == nil else { return }
    do {
      let engine = try CHHapticEngine()
      // taps only: no audio resources, so the recording session is untouched
      engine.playsHapticsOnly = true
      // a beat is under a second apart; idling down between them adds latency
      engine.isAutoShutdownEnabled = false
      engine.stoppedHandler = { [weak self] _ in
        self?.queue.async {
          self?.player = nil
          self?.engine = nil
        }
      }
      engine.resetHandler = { [weak self] in
        self?.queue.async {
          guard let self else { return }
          self.player = nil
          self.engine = nil
          if self.wanted { self.startEngine() }
        }
      }
      try engine.start()

      // a short, crisp click — felt clearly, too brief to read as a note
      let tap = CHHapticEvent(
        eventType: .hapticTransient,
        parameters: [
          CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.6),
          CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.8),
        ],
        relativeTime: 0
      )
      player = try engine.makePlayer(with: CHHapticPattern(events: [tap], parameters: []))
      self.engine = engine
    } catch {
      player = nil
      self.engine = nil
    }
  }
}
