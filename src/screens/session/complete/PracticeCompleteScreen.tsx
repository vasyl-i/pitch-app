/**
 * The end of today's guided practice: a warm close-out with what you did,
 * your streak, and one exit back Home. No decisions, just the win.
 */
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { BlurTargetView, BlurView } from 'expo-blur';
import { programCoolDown, useLessonSessionStore } from '@/features/learning';
import { useProgressStore } from '@/features/progress';
import { usePaywall, usePremiumStatus } from '@/features/subscription';
import { Button, CircleIconButton, COMPACT_SCREEN, Screen, useBottomInset } from '@/shared/ui';
import { spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { track } from '@/shared/lib/analytics';
import { maybeAskForReview } from '@/shared/lib/storeReview';
import type { RootScreenProps } from '@/app/navigation/types';
import { resetToTab } from '@/app/navigation/resetToTab';
import { useTodaySummary } from './useTodaySummary';
import { DaySummary } from './DaySummary';
import { UnlockCard } from './UnlockCard';
import { CoolDownCard } from './CoolDownCard';
import { programDayToday, programInput } from '../lessonFlow';
import ShareIcon from '../../../../assets/svg/ShareIcon';

/** let the screen settle before the rating sheet may appear over it */
const REVIEW_DELAY_MS = 1500;

export function PracticeCompleteScreen({ navigation }: RootScreenProps<'PracticeComplete'>) {
  const { t } = useTranslation();
  const bottomInset = useBottomInset();
  const blurTargetRef = useRef<View>(null);
  const stepCount = useLessonSessionStore((s) => s.steps.length);
  const { isPremium } = usePremiumStatus();
  const openPaywall = usePaywall('practice-complete');
  const today = useTodaySummary();
  const day = { steps: stepCount, pitchAccuracy: today.pitchAccuracy, perfectNotes: today.perfectNotes, rhythm: today.rhythm };
  const totalSessions = useProgressStore((s) => s.sessions.length);
  // offered after the program's finale only (not after the first day's fixed list)
  const hasFinale = useLessonSessionStore((s) => s.steps.some((step) => step.finale));
  const [coolDown] = useState(() => (hasFinale ? programCoolDown(programInput(), programDayToday()) : undefined));

  // asked once per visit, from the numbers the screen opened with
  const reviewStats = useRef({ streak: today.streak, totalSessions });
  useEffect(() => {
    const timer = setTimeout(() => void maybeAskForReview(reviewStats.current), REVIEW_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  const openShare = () => {
    track('share_card_opened', { streak: today.streak });
    navigation.navigate('ShareResult', { kind: 'day', streak: today.streak, exerciseCount: today.count, ...day });
  };

  return (
    <Screen noHorizontalPadding noBottomPadding>
      <View style={styles.header}>
        <CircleIconButton label={t('session.complete.share')} onPress={openShare} icon={<ShareIcon width={18} height={18} viewBox="0 0 16 16" />} />
      </View>
      <BlurTargetView ref={blurTargetRef} collapsable={false} style={styles.fill}>
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomInset + 5 * spacing.xxl }]}>
          <DaySummary day={day} />

          {coolDown && (
            <CoolDownCard
              title={coolDown.title}
              onPress={() => {
                track('cool_down_opened', { exercise: coolDown.id });
                // on its own, not as a lesson step: it never counts toward the day
                navigation.navigate('MelodyPractice', { exerciseId: coolDown.id, guided: false });
              }}
            />
          )}

          {/*{!isPremium && <UnlockCard onPress={openPaywall} />}*/}
        </ScrollView>
      </BlurTargetView>

      <BlurView
        intensity={10}
        tint="dark"
        blurTarget={blurTargetRef}
        blurMethod="dimezisBlurViewSdk31Plus"
        style={[styles.footer, { paddingBottom: bottomInset }]}
      >
        <Button title={t('common.done')} onPress={() => resetToTab(navigation, 'HomeTab')} />
        <Button
          title={t('session.complete.seeProgress')}
          variant="transparent"
          onPress={() => resetToTab(navigation, 'ProgressTab', { screen: 'ProgressOverview' })}
        />
      </BlurView>

    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { alignItems: 'flex-end', paddingHorizontal: spacing.lg },
  content: { alignItems: 'center', paddingTop: COMPACT_SCREEN ? 0 : 32, paddingHorizontal: spacing.lg },
  footer: { gap: 20, paddingTop: spacing.md, position: 'absolute', alignSelf: 'center', width: '100%', bottom: 0, paddingHorizontal: spacing.lg },
});
