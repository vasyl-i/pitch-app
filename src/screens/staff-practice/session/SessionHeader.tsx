import { Image, Pressable, StyleSheet, View } from 'react-native';
import type { Exercise } from '@/entities/exercise';
import { LiveAccuracy, MetronomeButton, speedBpm, useSpeedStore, type RunMode } from '@/features/staff-practice';
import { AppText, BackButton, ProgressBar } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { useRunProgress } from './useRunProgress';

/** the same gear as the Account tab's icon */
const GEAR = require('../../../../assets/bottom-bar/gear.png');

/** back, the exercise and where this run sits (step, key, round, tempo), the settings gear, the metronome switch, and under them the run's progress with the live accuracy */
export function SessionHeader({ title, context, bpm, rate, exercise, mode, premium, onBack, onSettings }: {
  title: string;
  /** what the progress bar runs over */
  exercise: Exercise;
  mode: RunMode;
  /** the step / key / round line, before the tempo */
  context: string;
  bpm: number;
  rate: number;
  /** Premium also shows the cents off beside the accuracy */
  premium: boolean;
  onBack: () => void;
  onSettings: () => void;
}) {
  const { t } = useTranslation();
  const metronome = useSpeedStore((s) => s.metronome);
  return (
    <View>
    <View style={styles.header}>
      <BackButton onPress={onBack} />
      <View style={styles.text}>
        <AppText variant="label">{title}</AppText>
        <AppText variant="caption">
          {context}
          {rate !== 1 ? ` · ${t('exercises.bpm', { bpm: speedBpm(bpm, rate) })}` : ''}
        </AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('staff.settings')}
        onPress={onSettings}
        style={({ pressed }) => [styles.gear, pressed && styles.pressed]}
      >
        <Image source={GEAR} style={styles.gearIcon} />
      </Pressable>
      {/* always shown; on a phone without a haptic engine (and the simulator) it switches on but stays still */}
      <MetronomeButton on={metronome} onToggle={() => useSpeedStore.getState().setMetronome(!metronome)} />
    </View>
    <View style={styles.progress}>
      <View style={styles.bar}>
        <RunProgressBar exercise={exercise} mode={mode} />
      </View>
      <LiveAccuracy showCents={premium} />
    </View>
    </View>
  );
}

/** on its own, so the playhead re-renders this bar and not the screen (and its full-screen canvases) around it */
function RunProgressBar({ exercise, mode }: { exercise: Exercise; mode: RunMode }) {
  return <ProgressBar progress={useRunProgress(exercise, mode)} height={4} color={palette.progressFill} />;
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  text: { flex: 1 },
  // a bare icon, but the same 48pt touch target as the buttons beside it
  gear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  gearIcon: { width: 22, height: 22, resizeMode: 'contain', tintColor: palette.textSecondary },
  pressed: { opacity: 0.7 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  bar: { flex: 1 },
});
