import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_BLUETOOTH_LATENCY_SEC, MAX_OUTPUT_LATENCY_SEC, resolveOutputLatencySec } from '../outputLatency';

describe('resolveOutputLatencySec', () => {
  it('never compensates a speaker or a wire, whatever is reported or stored', () => {
    assert.equal(resolveOutputLatencySec({ bluetooth: false, reportedSec: 0.012 }, null), 0);
    assert.equal(resolveOutputLatencySec({ bluetooth: false, reportedSec: 0.25 }, 0.3), 0);
  });

  it('uses a plausible system report on Bluetooth', () => {
    assert.equal(resolveOutputLatencySec({ bluetooth: true, reportedSec: 0.18 }, null), 0.18);
  });

  it('falls back to a typical delay when the report is missing or implausible', () => {
    for (const reportedSec of [null, -1, 0, 0.005, 2, Number.NaN]) {
      assert.equal(resolveOutputLatencySec({ bluetooth: true, reportedSec }, null), DEFAULT_BLUETOOTH_LATENCY_SEC);
    }
  });

  it('lets the user’s own setting win, clamped to a sane range', () => {
    assert.equal(resolveOutputLatencySec({ bluetooth: true, reportedSec: 0.18 }, 0.3), 0.3);
    assert.equal(resolveOutputLatencySec({ bluetooth: true, reportedSec: 0.18 }, 0), 0);
    assert.equal(resolveOutputLatencySec({ bluetooth: true, reportedSec: 0.18 }, 5), MAX_OUTPUT_LATENCY_SEC);
  });
});
