/**
 * Onboarding: set a daily practice reminder time.
 * On Save → request notification permissions, schedule the reminder, then the level question.
 * On Skip → straight to the level question, without asking for permissions.
 */
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { track } from '@/shared/lib/analytics';
import { usePreferencesStore } from '@/features/learning';
import { useProfileStore } from '@/entities/profile';
import { requestNotificationPermissions, schedulePracticeReminder } from '@/shared/lib/notifications';
import { AppText, Button, FlowHeading, FlowScreen, TimePicker } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { OnboardingScreenProps } from '@/app/navigation/types';
import { onboardingProgress } from './steps';

const BELL_IMAGE = require('../../../assets/notification-bell.png');

export function ReminderOnboardingScreen({ navigation }: OnboardingScreenProps<'Reminder'>) {
  const { t } = useTranslation();
  const setPreferences = usePreferencesStore((s) => s.setPreferences);
  const advanceOnboarding = useProfileStore((s) => s.advanceOnboarding);
  const [time, setTime] = useState(() => {
    const d = new Date();
    d.setHours(19, 0, 0, 0);
    return d;
  });

  const next = (reminder: boolean) => {
    advanceOnboarding('reminder-complete');
    track('onboarding_step', { step: 'reminder', reminder });
    navigation.navigate('Level');
  };

  const save = async () => {
    const hour = time.getHours();
    const minute = time.getMinutes();
    setPreferences({ reminderHour: hour, reminderMinute: minute });
    if (await requestNotificationPermissions()) await schedulePracticeReminder(hour, minute);
    next(true);
  };

  return (
    <FlowScreen onBack={navigation.goBack} progress={onboardingProgress('Reminder')}>
      <FlowHeading title={t('onboarding.reminder.title')} subtitle={t('onboarding.reminder.subtitle')} />
      <View style={styles.art}>
        <Image source={BELL_IMAGE} style={styles.bell} resizeMode="contain" />
        <View style={styles.picker}>
          <TimePicker label={t('onboarding.reminder.setTime')} value={time} onChange={setTime} />
        </View>
      </View>
      <Button title={t('common.save')} onPress={save} />
      <Pressable onPress={() => next(false)} style={styles.skip}>
        <AppText variant="body" color={palette.textPrimary}>
          {t('common.skip')}
        </AppText>
      </Pressable>
    </FlowScreen>
  );
}

const styles = StyleSheet.create({
  art: { flex: 1, justifyContent: 'center', paddingVertical: spacing.xl },
  bell: { width: 100, height: 100, alignSelf: 'center' },
  picker: { marginTop: spacing.xxl },
  skip: { alignSelf: 'center', padding: spacing.sm, marginTop: spacing.md },
});
