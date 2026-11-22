import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MetronomeButton, speedBpm, useSpeedStore } from '@/features/staff-practice';
import { AppText, BackButton, ProgressBar } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

/** back, the exercise and where this run sits (step, key, round, tempo), the settings gear and the metronome switch */
export function SessionHeader({ title, context, bpm, rate, progress, onBack, onSettings }: {
  title: string;
  /** how far through the exercise, 0–1 */
  progress: number;
  /** the step / key / round line, before the tempo */
  context: string;
  bpm: number;
  rate: number;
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
        <MaterialCommunityIcons name="cog-outline" size={22} color={palette.textSecondary} />
      </Pressable>
      {/* always shown; on a phone without a haptic engine (and the simulator) it switches on but stays still */}
      <MetronomeButton on={metronome} onToggle={() => useSpeedStore.getState().setMetronome(!metronome)} />
    </View>
    <View style={styles.progress}>
      <ProgressBar progress={progress} height={4} color={palette.progressFill} />
    </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  text: { flex: 1 },
  // a bare icon, but the same 48pt touch target as the buttons beside it
  gear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  progress: { marginTop: spacing.md },
});
