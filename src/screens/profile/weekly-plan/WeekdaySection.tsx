import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { dayIsCustom, fitWeeklyDay, type Activity, type WeeklyExerciseEntry } from '@/features/learning';
import type { PitchRange } from '@/shared/lib/music';
import { difficultyLabel } from '@/features/ear-training';
import { AppText } from '@/shared/ui';
import { palette, radii, spacing, whiteAlpha } from '@/shared/theme';
import { formatApproxDuration, t as translate, useTranslation } from '@/shared/i18n';

/**
 * One weekday: its summary row, and when open its exercises with remove
 * buttons, "Add exercise" and, for a day the user edited, "Reset to automatic".
 */
export function WeekdaySection({ label, entries, dailyMinutes, range, expanded, onToggle, onRemove, onAdd, onReset }: {
  label: string;
  entries: WeeklyExerciseEntry[];
  /** the singer's daily minutes: lengths are shown fitted to it, as Today runs them */
  dailyMinutes: number;
  range: PitchRange | null;
  expanded: boolean;
  onToggle: () => void;
  onRemove: (index: number) => void;
  onAdd: () => void;
  /** hand a hand-edited day back to the automatic plan */
  onReset: () => void;
}) {
  const { t } = useTranslation();
  const { items, totalSeconds } = useMemo(() => fitWeeklyDay(entries, dailyMinutes, range), [entries, dailyMinutes, range]);
  const custom = dayIsCustom(entries);
  const summary =
    items.length > 0
      ? `${t('profile.weekly.exerciseCount', { count: items.length })} · ${formatApproxDuration(totalSeconds)}`
      : t('profile.weekly.noExercises');

  return (
    <View style={styles.section}>
      <Pressable onPress={onToggle} accessibilityRole="button">
        {({ pressed }) => (
          <View style={[styles.dayRow, pressed && styles.pressed]}>
            <View style={styles.fill}>
              <AppText variant="label">{label}</AppText>
              <AppText variant="caption" style={styles.summary}>
                {custom ? `${summary} · ${t('profile.weekly.editedByYou')}` : summary}
              </AppText>
            </View>
            <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={palette.textFaint} />
          </View>
        )}
      </Pressable>

      {expanded && (
        <View style={styles.expanded}>
          {items.length > 0 ? (
            items.map(({ entry, activity, rounds, seconds }, idx) => (
              <View key={`${entry.activityId}-${idx}`} style={styles.entry}>
                <View style={styles.fill}>
                  <AppText variant="small" color={palette.textPrimary}>
                    {activity.title}
                  </AppText>
                  <AppText variant="caption" style={styles.entryMeta}>
                    {[formatApproxDuration(seconds), repsLabel(activity, rounds)].filter(Boolean).join(' · ')}
                    {entry.difficultyId ? ` · ${difficultyLabel(entry.activityId, entry.difficultyId)}` : ''}
                  </AppText>
                </View>
                <Pressable onPress={() => onRemove(idx)} hitSlop={12} accessibilityRole="button" accessibilityLabel={t('profile.weekly.remove')}>
                  <Ionicons name="close-circle" size={22} color={palette.textFaint} />
                </Pressable>
              </View>
            ))
          ) : (
            <AppText variant="caption" style={styles.empty}>
              {t('profile.weekly.noExercisesDay')}
            </AppText>
          )}

          <View style={styles.actions}>
            <Pressable onPress={onAdd} accessibilityRole="button" style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
              <Ionicons name="add" size={16} color={palette.accent} />
              <AppText variant="small" color={palette.accent}>
                {t('profile.weekly.add')}
              </AppText>
            </Pressable>
            {custom && (
              <Pressable onPress={onReset} accessibilityRole="button" style={({ pressed }) => [styles.reset, pressed && styles.pressed]}>
                <Ionicons name="refresh" size={15} color={palette.textSecondary} />
                <AppText variant="small" color={palette.textSecondary}>
                  {t('profile.weekly.reset')}
                </AppText>
              </Pressable>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

/** "5 rounds" for an ear drill, "2 keys" for a scale sung in several keys; nothing for a single run */
function repsLabel(activity: Activity, rounds: number): string {
  if (activity.kind === 'ear') return translate('profile.weekly.rounds', { count: rounds });
  return rounds > 1 ? translate('profile.weekly.keys', { count: rounds }) : '';
}

const styles = StyleSheet.create({
  section: { borderBottomWidth: 1, borderBottomColor: whiteAlpha(0.06) },
  dayRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  pressed: { opacity: 0.7 },
  fill: { flex: 1 },
  summary: { marginTop: 2 },
  expanded: { paddingBottom: spacing.md },
  entry: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, paddingLeft: spacing.sm },
  entryMeta: { marginTop: 1 },
  empty: { paddingVertical: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  reset: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: palette.surface,
  },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: palette.accentTint,
  },
});
