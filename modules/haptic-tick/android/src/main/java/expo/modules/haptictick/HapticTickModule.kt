package expo.modules.haptictick

import android.content.Context
import android.media.AudioAttributes
import android.os.Build
import android.os.Handler
import android.os.HandlerThread
import android.os.Process
import android.os.SystemClock
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlin.math.ceil

/**
 * The metronome's tap. Only a crisp predefined click counts as support: an old
 * rumble motor can't stop fast enough to mark a beat (a 20 ms buzz smears into
 * the next one), so on those phones the feature is hidden instead.
 *
 * The beats are timed here, on a thread of their own: JS says once where beat
 * zero falls and how far apart beats are, and a busy JS or main thread can't
 * make a tap late after that.
 */
class HapticTickModule : Module() {
  /** beats and binder calls, off the JS and main threads; started with the first run */
  private var thread: HandlerThread? = null
  private var handler: Handler? = null

  // on the handler's thread only
  /** uptime ms the tap of beat zero is sent at */
  private var zeroAt = 0.0
  private var intervalMs = 0.0
  private var beat = 0L

  private val onBeat = object : Runnable {
    override fun run() {
      tap()
      beat += 1
      scheduleBeat()
    }
  }

  /** every beat off the same zero, so no error builds up from one to the next */
  private fun scheduleBeat() {
    handler?.postAtTime(onBeat, (zeroAt + beat * intervalMs).toLong())
  }

  @Synchronized
  private fun beatHandler(): Handler {
    handler?.let { return it }
    val t = HandlerThread("haptic-tick", Process.THREAD_PRIORITY_URGENT_AUDIO).also { it.start() }
    thread = t
    return Handler(t.looper).also { handler = it }
  }

  @Synchronized
  private fun stopThread() {
    handler?.removeCallbacksAndMessages(null)
    thread?.quitSafely()
    handler = null
    thread = null
  }

  private val vibrator: Vibrator? by lazy {
    val context = appContext.reactContext ?: return@lazy null
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      (context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)?.defaultVibrator
    } else {
      @Suppress("DEPRECATION")
      context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    }
  }

  /** null when the hardware can't play a short, sharp click */
  private val effect: VibrationEffect? by lazy {
    val vibrator = vibrator ?: return@lazy null
    if (!vibrator.hasVibrator()) return@lazy null
    when {
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.R &&
        vibrator.areAllPrimitivesSupported(VibrationEffect.Composition.PRIMITIVE_CLICK) ->
        VibrationEffect.startComposition()
          .addPrimitive(VibrationEffect.Composition.PRIMITIVE_CLICK, 0.7f)
          .compose()
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q &&
        vibrator.areAllEffectsSupported(VibrationEffect.EFFECT_CLICK) == Vibrator.VIBRATION_EFFECT_SUPPORT_YES ->
        VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK)
      else -> null
    }
  }

  private fun tap() {
    val vibrator = vibrator ?: return
    vibrate(vibrator, effect ?: return)
  }

  private fun vibrate(vibrator: Vibrator, effect: VibrationEffect) {
    // media usage: a metronome is part of the practice, not touch feedback,
    // so it isn't silenced by the "touch vibration" setting
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      vibrator.vibrate(effect, VibrationAttributes.createForUsage(VibrationAttributes.USAGE_MEDIA))
    } else {
      @Suppress("DEPRECATION")
      vibrator.vibrate(
        effect,
        AudioAttributes.Builder()
          .setUsage(AudioAttributes.USAGE_MEDIA)
          .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
          .build()
      )
    }
  }

  override fun definition() = ModuleDefinition {
    Name("HapticTick")

    Function("isSupported") {
      effect != null
    }

    // the vibrator service needs no warming up; kept for parity with iOS
    Function("prepare") {}

    Function("release") {
      stopThread()
    }

    // `zeroAtMs`: epoch ms beat zero's tap is sent at (it may be long past, or
    // ahead with earlier beats counting in). Replaces any beats already running.
    Function("startBeats") { zeroAtMs: Double, intervalMs: Double ->
      if (intervalMs >= MIN_INTERVAL_MS && effect != null) {
        // both clocks read together: epoch to say it in, uptime to run on
        val zero = SystemClock.uptimeMillis() + (zeroAtMs - System.currentTimeMillis())
        val handler = beatHandler()
        handler.removeCallbacks(onBeat)
        handler.post {
          handler.removeCallbacks(onBeat)
          // the first beat still to come, or so little past that it isn't worth missing
          val next = ceil((SystemClock.uptimeMillis() - LATE_MS - zero) / intervalMs).toLong()
          // a re-sync mid-beat: don't tap again the one just tapped
          val lastTap = this@HapticTickModule.zeroAt + (beat - 1) * this@HapticTickModule.intervalMs
          val repeat = this@HapticTickModule.intervalMs > 0 && zero + next * intervalMs - lastTap < intervalMs / 2
          this@HapticTickModule.zeroAt = zero
          this@HapticTickModule.intervalMs = intervalMs
          beat = if (repeat) next + 1 else next
          scheduleBeat()
        }
      }
    }

    Function("stopBeats") {
      // later runs start afresh: the last tap of this one is nothing to them
      handler?.let { h ->
        h.removeCallbacks(onBeat)
        h.post {
          h.removeCallbacks(onBeat)
          intervalMs = 0.0
        }
      }
    }

    // JS, which ends the beats, is paused in the background: hold them until it's back
    OnActivityEntersBackground {
      handler?.removeCallbacks(onBeat)
    }

    OnActivityEntersForeground {
      handler?.let { h ->
        h.post {
          if (intervalMs > 0) {
            h.removeCallbacks(onBeat)
            beat = ceil((SystemClock.uptimeMillis() - zeroAt) / intervalMs).toLong()
            scheduleBeat()
          }
        }
      }
    }

    OnDestroy {
      stopThread()
    }
  }

  private companion object {
    /** faster than any exercise; a guard against a runaway loop */
    const val MIN_INTERVAL_MS = 100.0
    /** a beat this little past still taps */
    const val LATE_MS = 40.0
  }
}
