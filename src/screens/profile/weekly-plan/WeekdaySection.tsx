import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { difficultyLabel } from '@/features/ear-training';
import { AppText } from '@/shared/ui';
import { palette, spacing, whiteAlpha } from '@/shared/theme';
import { formatApproxDuration, t as translate, useTranslation } from '@/shared/i18n';
import type { ComingUpDay, ComingUpItem } from './useComingUp';

/** One day of the coming week: its summary row, and when open its exercises. Read-only. */
export function WeekdaySection({ day, expanded, onToggle }: { day: ComingUpDay; expanded: boolean; onToggle: () => void }) {
  const { t } = useTranslation();
  const label = day.isToday ? t('profile.weekly.today') : day.label;
  const summary =
    day.items.length > 0
      ? `${t('profile.weekly.exerciseCount', { count: day.items.length })} · ${formatApproxDuration(day.totalSeconds)}`
      : t('profile.weekly.noExercises');

  return (
    <View style={styles.section}>
      <Pressable onPress={onToggle} accessibilityRole="button">
        {({ pressed }) => (
          <View style={[styles.dayRow, pressed && styles.pressed]}>
            <View style={styles.fill}>
              <AppText variant="label">{label}</AppText>
              <AppText variant="caption" style={styles.summary}>
                {summary}
              </AppText>
            </View>
            <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={palette.textFaint} />
          </View>
        )}
      </Pressable>

      {expanded && (
        <View style={styles.expanded}>
          {day.items.length > 0 ? (
            day.items.map((item) => (
              <View key={item.key} style={styles.entry}>
                <AppText variant="small" color={palette.textPrimary}>
                  {item.title}
                </AppText>
                <AppText variant="caption" style={styles.entryMeta}>
                  {[formatApproxDuration(item.seconds), repsLabel(item)].filter(Boolean).join(' · ')}
                  {item.difficultyId ? ` · ${difficultyLabel(item.activityId, item.difficultyId)}` : ''}
                </AppText>
              </View>
            ))
          ) : (
            <AppText variant="caption" style={styles.empty}>
              {t('profile.weekly.noExercisesDay')}
            </AppText>
          )}
        </View>
      )}
    </View>
  );
}

/** "5 rounds" for an ear drill, "2 keys" for a scale sung in several keys; nothing for a single run */
function repsLabel(item: ComingUpItem): string {
  if (item.kind === 'ear') return translate('profile.weekly.rounds', { count: item.rounds });
  return item.rounds > 1 ? translate('profile.weekly.keys', { count: item.rounds }) : '';
}

const styles = StyleSheet.create({
  section: { borderBottomWidth: 1, borderBottomColor: whiteAlpha(0.06) },
  dayRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  pressed: { opacity: 0.7 },
  fill: { flex: 1 },
  summary: { marginTop: 2 },
  expanded: { paddingBottom: spacing.md },
  entry: { paddingVertical: spacing.sm, paddingLeft: spacing.sm },
  entryMeta: { marginTop: 1 },
  empty: { paddingVertical: spacing.sm },
});
