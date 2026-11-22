import AVFoundation
import ExpoModulesCore

public class PitchNativeModule: Module {
  private var processors: [Int: UnsafeMutablePointer<PitchProcessorState>] = [:]
  private var gates: [Int: UnsafeMutablePointer<VoiceGateState>] = [:]
  private var nextId = 1

  public func definition() -> ModuleDefinition {
    Name("PitchNative")

    // --- Output route ---

    // Where the sound is going and how late it gets there. `latencySec` is the
    // system's own estimate for the live route, which includes the Bluetooth
    // link when there is one.
    Function("outputInfo") { () -> [String: Any] in
      let session = AVAudioSession.sharedInstance()
      let outputs = session.currentRoute.outputs
      let bluetoothPorts: [AVAudioSession.Port] = [.bluetoothA2DP, .bluetoothLE, .bluetoothHFP]
      let bluetooth = outputs.contains { bluetoothPorts.contains($0.portType) }
      return [
        "bluetooth": bluetooth,
        "name": outputs.first?.portName ?? "",
        "latencySec": session.outputLatency + session.ioBufferDuration,
      ]
    }

    // --- Processor lifecycle ---

    Function("createProcessor") { () -> Int in
      let id = self.nextId
      self.nextId += 1
      let ptr = UnsafeMutablePointer<PitchProcessorState>.allocate(capacity: 1)
      pitch_processor_init(ptr)
      self.processors[id] = ptr
      return id
    }

    Function("resetProcessor") { (id: Int) in
      guard let ptr = self.processors[id] else { return }
      pitch_processor_reset(ptr)
    }

    // Semi-occluded sound (lip trill, hum, straw): the levelled retry accepts a shallower dip.
    Function("setOccluded") { (id: Int, occluded: Bool) in
      guard let ptr = self.processors[id] else { return }
      pitch_processor_set_occluded(ptr, occluded ? 1 : 0)
    }

    Function("destroyProcessor") { (id: Int) in
      guard let ptr = self.processors[id] else { return }
      ptr.deallocate()
      self.processors.removeValue(forKey: id)
    }

    // --- Main frame processing ---

    Function("processFrame") { (id: Int, samples: [Double], sampleRate: Int) -> [String: Any]? in
      guard let ptr = self.processors[id] else { return nil }
      var floats = samples.map { Float($0) }
      var result = PitchResult()
      let valid = pitch_processor_process(
        ptr,
        &floats,
        Int32(floats.count),
        Int32(sampleRate),
        &result
      )
      if valid == 0 { return nil }

      var dict: [String: Any] = [
        "rms": Double(result.rms),
        "clarity": Double(result.clarity),
        "clipped": result.clipped != 0
      ]
      if result.has_frequency != 0 {
        dict["frequency"] = Double(result.frequency)
      }
      return dict
    }

    /**
     The per-frame call: reads the recorder's Float32Array in place, detects
     pitch and, given a gate (`gateId` 0 = none), runs the voice gate on the
     result — confirming a voiced frame's pitch when `confirm` is set. Writes
     [hasFrequency, frequency, rms, clarity, clipped, voiced] into `out` (a
     reused Float32Array of 6): one call, no conversions, nothing allocated.
     */
    Function("processSamples") {
      (id: Int, samples: Float32Array, sampleRate: Int, out: Float32Array, gateId: Int, nowMs: Double, confirm: Bool) -> Bool in
      guard let ptr = self.processors[id], out.length >= 6 else { return false }
      var result = PitchResult()
      var voiced: Int32 = 0
      let valid = pitch_process_gated(
        ptr,
        gateId == 0 ? nil : self.gates[gateId],
        samples.rawPointer.assumingMemoryBound(to: Float.self),
        Int32(samples.length),
        Int32(sampleRate),
        nowMs,
        confirm ? 1 : 0,
        &result,
        &voiced
      )
      if valid == 0 { return false }
      let o = out.rawPointer.assumingMemoryBound(to: Float.self)
      o[0] = Float(result.has_frequency)
      o[1] = result.frequency
      o[2] = result.rms
      o[3] = result.clarity
      o[4] = Float(result.clipped)
      o[5] = Float(voiced)
      return true
    }

    // --- Voice gate lifecycle ---

    Function("createVoiceGate") { () -> Int in
      let id = self.nextId
      self.nextId += 1
      let ptr = UnsafeMutablePointer<VoiceGateState>.allocate(capacity: 1)
      voice_gate_init(ptr)
      self.gates[id] = ptr
      return id
    }

    Function("voiceGateAccept") { (id: Int, rms: Double, midi: Double, hasMidi: Bool, nowMs: Double) -> Bool in
      guard let ptr = self.gates[id] else { return false }
      return voice_gate_accept(
        ptr,
        Float(rms),
        Float(midi),
        hasMidi ? 1 : 0,
        nowMs
      ) != 0
    }

    Function("voiceGateConfirm") { (id: Int, midi: Double, nowMs: Double) in
      guard let ptr = self.gates[id] else { return }
      voice_gate_confirm(ptr, Float(midi), nowMs)
    }

    Function("voiceGateReset") { (id: Int) in
      guard let ptr = self.gates[id] else { return }
      voice_gate_reset(ptr)
    }

    Function("destroyVoiceGate") { (id: Int) in
      guard let ptr = self.gates[id] else { return }
      ptr.deallocate()
      self.gates.removeValue(forKey: id)
    }

    OnDestroy {
      for (_, ptr) in self.processors { ptr.deallocate() }
      for (_, ptr) in self.gates { ptr.deallocate() }
      self.processors.removeAll()
      self.gates.removeAll()
    }
  }
}
