/**
 * Coming up: the next seven days of practice, read-only. Every day follows
 * the shape of a voice lesson, built for the singer's level (see the
 * learning program); there is nothing to edit.
 */
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { BackButton, Screen, ScreenHeader } from '@/shared/ui';
import { spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { RootScreenProps } from '@/app/navigation/types';
import { useComingUp } from './useComingUp';
import { WeekdaySection } from './WeekdaySection';

export function WeeklyPlanScreen({ navigation }: RootScreenProps<'WeeklyPlan'>) {
  const { t } = useTranslation();
  const days = useComingUp();
  const [expanded, setExpanded] = useState<string | null>(() => days[0]?.dayKey ?? null);

  return (
    <Screen noBottomPadding>
      {/* fixed above the scrolling list */}
      <BackButton onPress={navigation.goBack} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <ScreenHeader title={t('profile.weekly.title')} subtitle={t('profile.weekly.subtitle')} large />
        <View style={styles.days}>
          {days.map((day) => (
            <WeekdaySection
              key={day.dayKey}
              day={day}
              expanded={expanded === day.dayKey}
              onToggle={() => setExpanded((cur) => (cur === day.dayKey ? null : day.dayKey))}
            />
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.lg + spacing.sm, paddingBottom: spacing.xxl },
  days: { marginTop: spacing.xl },
});
