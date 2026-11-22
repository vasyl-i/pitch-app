import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, FlowHeading } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { translatedRecord, useTranslation } from '@/shared/i18n';
import { ConfidenceMeter, ScrollingPitchCanvas, usePitchTrail } from '@/features/pitch-visualization';
import { midiToName } from '@/shared/lib/music';
import { LOW_CONFIDENCE_THRESHOLD, useGuidedRangeDetection, type RangeDirection } from '../lib/guidedDetection';

export interface DetectionResult {
  midi: number;
  confidence: number;
}

const TITLE = translatedRecord<RangeDirection>({
  low: 'vocalRange.detect.titleLow',
  high: 'vocalRange.detect.titleHigh',
});
const INSTRUCTION = translatedRecord<RangeDirection>({
  low: 'vocalRange.detect.instructionLow',
  high: 'vocalRange.detect.instructionHigh',
});

/**
 * The body of one detection phase (low or high) — live note, staff, hold
 * progress, confidence, and the capture/retry/continue controls. Both
 * onboarding and the settings "run detection again" flow render this same
 * component; only the thin screen wrappers around it differ in what they do
 * with a captured result.
 */
export function DetectionFlow({ direction, onCaptured }: {
  direction: RangeDirection;
  onCaptured: (result: DetectionResult) => void;
}) {
  const { t } = useTranslation();
  const detection = useGuidedRangeDetection(direction);
  const { status, errorMessage, currentMidi, currentFrequency, liveConfidence, bestMidi, bestConfidence, start, stop, retry } =
    detection;
  const { trail, now, push, reset: resetTrail } = usePitchTrail();

  useEffect(() => {
    start();
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // feed live pitch into the trail buffer
  useEffect(() => {
    push(currentMidi);
  }, [currentMidi, push]);

  const captured = bestMidi !== null;
  return (
    <View style={styles.fill}>
      <FlowHeading title={TITLE[direction]} subtitle={INSTRUCTION[direction]} />

      {status === 'error' ? (
        <View style={styles.center}>
          <AppText variant="body" color={palette.danger} center>
            {errorMessage}
          </AppText>
          <Button variant="transparent" title={t('common.tryAgain')} onPress={start} style={styles.retry} />
        </View>
      ) : (
        <>
          <CapturedNote midi={bestMidi} />

          {/* takes whatever height is left, so the screen fits any phone without scrolling */}
          <View style={styles.canvas}>
            <ScrollingPitchCanvas
              trail={trail}
              liveMidi={currentMidi}
              currentTime={now}
              trailColor={liveConfidence >= 0.35 ? palette.accent : palette.textFaint}
              liveFrequency={currentFrequency}
            />
          </View>

          <View style={styles.meter}>
            <ConfidenceMeter confidence={liveConfidence} />
          </View>

          {/* the warning's line is always laid out, so it never pushes the buttons down */}
          <AppText
            variant="caption"
            color={palette.warning}
            center
            numberOfLines={2}
            style={[styles.lowConfidence, !(captured && bestConfidence < LOW_CONFIDENCE_THRESHOLD) && styles.invisible]}
          >
            {t('vocalRange.detect.lowConfidence')}
          </AppText>

          {/* both buttons are always there: Continue waits for a note, Try again appears with it */}
          <View style={styles.actions}>
            <View style={!captured && styles.invisible} pointerEvents={captured ? 'auto' : 'none'}>
              <Button
                title={t('common.tryAgain')}
                variant="transparent"
                disabled={!captured}
                onPress={() => {
                  retry();
                  resetTrail();
                }}
              />
            </View>
            <Button
              title={t('common.continue')}
              disabled={!captured}
              onPress={() => bestMidi !== null && onCaptured({ midi: bestMidi, confidence: bestConfidence })}
            />
          </View>
        </>
      )}
    </View>
  );
}

/** the best note held so far, or a blank of the same height before there is one */
function CapturedNote({ midi }: { midi: number | null }) {
  const { t } = useTranslation();
  return (
    <View style={styles.captured}>
      <AppText variant="caption">{midi !== null ? t('vocalRange.detect.captured') : ' '}</AppText>
      <AppText variant="score" color={palette.accent} style={styles.capturedNote}>
        {midi !== null ? midiToName(midi) : ' '}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  retry: { marginTop: spacing.lg, alignSelf: 'stretch' },
  captured: { alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.md },
  capturedNote: { marginTop: 2 },
  canvas: { flex: 1, minHeight: 96, maxHeight: 240 },
  meter: { marginTop: spacing.lg },
  lowConfidence: { marginTop: spacing.sm, minHeight: 32 },
  invisible: { opacity: 0 },
  actions: { gap: spacing.md, marginTop: 'auto', paddingTop: spacing.sm },
});
