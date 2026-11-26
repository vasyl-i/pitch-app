import { StyleSheet, View } from 'react-native';
import { useMemo, useState } from 'react';
import {
  cuesStartingNote,
  MicGlow,
  PracticeCanvas,
  runMode,
  speedLevelsFor,
  useHapticMetronome,
  useListenIntro,
  useSpeedStore,
  useStaffSession,
  useStaffStore,
  sungWell,
} from '@/features/staff-practice';
import { Button, Screen } from '@/shared/ui';
import { spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { StageTransition } from '../StageTransition';
import { useRunRecording } from './useRunRecording';
import { useListenPrompt } from './useListenPrompt';
import { useRunActions } from './useRunActions';
import { useRunContext } from './useRunContext';
import type { StaffSessionProps } from './types';
import { SessionHeader } from './SessionHeader';
import { PracticeSettingsSheet } from './PracticeSettingsSheet';
import { estimateMinutes, useExerciseMeta } from '../exerciseMeta';
import { ErrorOverlay, NoInputOverlay, Overlay, RoundSummaryOverlay } from './RunOverlays';
import { detectingLevel, useLessonSessionStore, useLevelStore } from '@/features/learning';
import { LevelResultCard } from '../LevelResultCard';
import { advanceAfterStep } from '../../session/lessonFlow';
import { firstDayResult, onLastFirstDayStep } from '../../session/firstDay';


/** one run of one key: preview, sing-along, solo, and its result */
export function StaffSession(p: StaffSessionProps) {
  const { t } = useTranslation();
  const { keyLabel, headerLine, roundLabel } = useRunContext(p);
  const mode = runMode(p.exercise, p.whole);
  const { restart, skipListen, partialSummary } = useStaffSession(p.exercise, p.rate, mode);
  // felt, not heard: an audible click would reach the mic (see useHapticMetronome)
  useHapticMetronome(useSpeedStore((s) => s.metronome), p.exercise.bpm, p.rate);

  const status = useStaffStore((s) => s.status);
  const errorMessage = useStaffStore((s) => s.errorMessage);
  const errorMicDenied = useStaffStore((s) => s.errorMicDenied);
  const lastRound = p.round >= p.rounds - 1;
  const { summary } = useRunRecording({
    exercise: p.exercise,
    rate: p.rate,
    loop: p.loop,
    lastRound,
    restart,
    onRoundRecorded: p.onRoundRecorded,
    partialSummary: p.whole ? partialSummary : undefined,
  });
  const listenPrompt = useListenPrompt(keyLabel, p.keyChange);
  // the "listen" card, like the "your turn" one; a whole song has no
  // preview, a range run hears its first key
  const listenIntro = useListenIntro(p.rate, mode.listenFirst);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const meta = useExerciseMeta(p.exercise, estimateMinutes(p.exercise, p.rate, p.rounds, p.whole));
  const actions = useRunActions({ navigation: p.navigation, guided: p.guided, lastRound, restart, nextRound: p.onRoundDone });

  // a not-sure singer's last first-day exercise ends on their level, not its score
  const measuring = useLevelStore((s) => p.guided && detectingLevel(s));
  const completedCount = useLessonSessionStore((s) => s.completedSlots.length);
  const levelResult = useMemo(
    () => (summary && measuring && lastRound && onLastFirstDayStep() ? firstDayResult(p.exercise.id, summary.score) : null),
    // completedCount: the step list it reads is in another store
    [summary, measuring, lastRound, p.exercise.id, completedCount], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const canvasRunning = status === 'running' || status === 'listen' || status === 'accompanied';
  const showOverlay = status === 'error' || status === 'no-input' || status === 'transition' || listenIntro || !!summary;
  const previewing = status === 'listen' && !listenIntro;

  return (
    <Screen overlay={status === 'accompanied' || status === 'running' ? <MicGlow /> : undefined}>
      {!summary && (
        <SessionHeader
          title={p.exercise.title}
          context={headerLine}
          bpm={p.exercise.bpm}
          rate={p.rate}
          exercise={p.exercise}
          mode={mode}
          onBack={p.navigation.goBack}
          onSettings={() => setSettingsOpen(true)}
        />
      )}

      {/* Canvas stays mounted across all stages so the Skia clock and layout
          are always warm — remounting causes a layout + offset-init delay that
          desyncs audio from the playhead. Overlay cards cover it when needed. */}
      <View style={[styles.stage, (!canvasRunning || listenIntro) && styles.hidden]} pointerEvents={showOverlay ? 'none' : 'auto'}>
        <View style={styles.canvas}>
          <PracticeCanvas
            targets={p.exercise.notes}
            previewNotes={p.exercise.previewNotes}
            demoNoteCount={p.exercise.demoNoteCount}
            rate={p.rate}
            bpm={p.exercise.bpm}
            running={canvasRunning}
            showNoteLabels
            fitMidi={p.ladderSpan}
            // a whole song is far too long to fit across: show a stretch of it and scroll
            windowSec={p.whole ? WHOLE_SONG_WINDOW_SEC : undefined}
          />
        </View>

        {/* pinned to the bottom, one row high: Skip preview joins Restart
            while the preview plays, so the canvas above never resizes. Laid
            out under the listen card too (the stage is hidden then), so the
            canvas has its final size before it first shows */}
        {(!showOverlay || listenIntro) && (
          <View style={styles.actions}>
            <Button title={t('staff.restart')} variant="ghost" onPress={restart} style={styles.action} />
            {previewing && <Button title={t('staff.skipPreview')} variant="ghost" onPress={skipListen} style={styles.action} />}
          </View>
        )}
      </View>

      <PracticeSettingsSheet
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        bpm={p.exercise.bpm}
        levels={speedLevelsFor(p.exercise.notes)}
        rate={p.rate}
        onRate={p.setRate}
        premium={p.premium}
        onLocked={p.onLockedSpeed}
        direction={p.direction}
        onDirection={p.setDirection}
      />

      {status === 'error' && <ErrorOverlay message={errorMessage} micDenied={errorMicDenied} onRetry={restart} exits={actions.noInputExits} />}
      {status === 'no-input' && <NoInputOverlay onRetry={restart} exits={actions.noInputExits} />}
      {listenIntro && (
        <Overlay>
          <StageTransition title={listenPrompt.title} body={listenPrompt.body} />
        </Overlay>
      )}
      {status === 'transition' && (
        <Overlay>
          <StageTransition
            title={t('staff.transition.title')}
            body={t(cuesStartingNote(p.exercise) ? 'staff.transition.firstNote' : mode.singAlongOnly ? 'staff.transition.singAlong' : 'staff.transition.onYourOwn')}
          />
        </Overlay>
      )}
      {summary && levelResult && (
        <Overlay>
          <LevelResultCard
            level={levelResult.level}
            title={p.exercise.title}
            meta={meta}
            onSave={() => {
              useLevelStore.getState().setDetected(levelResult.level);
              advanceAfterStep(p.navigation);
            }}
            onTryAgain={restart}
            onClose={actions.summary.onClose}
          />
        </Overlay>
      )}
      {summary && !levelResult && (
        <RoundSummaryOverlay
          summary={summary}
          roundLabel={roundLabel}
          title={p.exercise.title}
          meta={meta}
          {...actions.summary}
          onShare={() =>
            p.navigation.navigate('ShareResult', {
              kind: 'phrase',
              title: p.exercise.title,
              meta,
              score: summary.score,
              avgCents: summary.avgCents,
              rhythm: summary.rhythm,
              stability: summary.stability,
              notesOnPitch: summary.results.filter(sungWell).length,
              notesTotal: p.exercise.notes.length,
            })
          }
        />
      )}
    </Screen>
  );
}

/** phrase seconds of a whole song on screen at once */
const WHOLE_SONG_WINDOW_SEC = 10;

const styles = StyleSheet.create({
  stage: { flex: 1 },
  hidden: { opacity: 0 },
  canvas: { flex: 1, marginVertical: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1, paddingHorizontal: spacing.md },
});
