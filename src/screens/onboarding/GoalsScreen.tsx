/**
 * Onboarding: pick which areas the user wants to improve.
 * Multi-select, skip-able. Choices weight the weekly plan toward the skills
 * they train (see `planVariedWeek`) and set the lesson generator's primary goal.
 */
import { useState, type ComponentType } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import { IMPROVEMENT_GOAL_LABELS, type ImprovementGoal, usePreferencesStore } from '@/features/learning';
import { useProfileStore } from '@/entities/profile';
import { AppText, Button, FlowHeading, FlowScreen } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { translatedRecord, useTranslation } from '@/shared/i18n';
import { track } from '@/shared/lib/analytics';
import type { OnboardingScreenProps } from '@/app/navigation/types';
import OneNoteGradient from '../../../assets/svg/expreience-icons/OneNoteGradient';
import HeadphonesGradient from '../../../assets/svg/expreience-icons/HeadphonesGradient';
import MicGradient from '../../../assets/svg/expreience-icons/MicGradient';
import { OptionRow } from './ui/OptionRow';
import { onboardingProgress } from './steps';

const GOAL_OPTIONS: { id: ImprovementGoal; Icon: ComponentType<SvgProps> }[] = [
  { id: 'sing-in-tune', Icon: OneNoteGradient },
  { id: 'hit-notes', Icon: HeadphonesGradient },
  { id: 'feel-confident', Icon: MicGradient },
];

const GOAL_DETAILS = translatedRecord<ImprovementGoal>({
  'sing-in-tune': 'onboarding.goals.singInTuneDetail',
  'hit-notes': 'onboarding.goals.hitNotesDetail',
  'feel-confident': 'onboarding.goals.feelConfidentDetail',
});

/** Map onboarding improvement goals to the primary learning goal for the lesson generator. */
function derivePrimaryGoal(goals: ImprovementGoal[]): 'sing-in-tune' | 'train-ear' | 'vocal-control' {
  if (goals.includes('sing-in-tune')) return 'sing-in-tune';
  if (goals.includes('hit-notes')) return 'train-ear';
  return 'vocal-control';
}

export function GoalsScreen({ navigation }: OnboardingScreenProps<'Goals'>) {
  const { t } = useTranslation();
  const setPreferences = usePreferencesStore((s) => s.setPreferences);
  const advanceOnboarding = useProfileStore((s) => s.advanceOnboarding);
  const [selected, setSelected] = useState<ImprovementGoal[]>([]);

  const toggle = (id: ImprovementGoal) => setSelected((prev) => (prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]));
  const next = (save: boolean) => {
    if (save && selected.length > 0) setPreferences({ improvementGoals: selected, primaryGoal: derivePrimaryGoal(selected) });
    advanceOnboarding('goals-complete');
    track('onboarding_step', { step: 'goals', goals_chosen: save ? selected.length : 0 });
    navigation.navigate('Reminder');
  };

  return (
    <FlowScreen onBack={navigation.goBack} progress={onboardingProgress('Goals')}>
      <FlowHeading title={t('onboarding.goals.title')} subtitle={t('onboarding.goals.subtitle')} />
      <View style={styles.options}>
        {GOAL_OPTIONS.map(({ id, Icon }) => (
          <OptionRow
            key={id}
            Icon={Icon}
            title={IMPROVEMENT_GOAL_LABELS[id]}
            subtitle={GOAL_DETAILS[id]}
            selected={selected.includes(id)}
            multi
            onPress={() => toggle(id)}
          />
        ))}
      </View>
      <View style={styles.fill} />
      <Pressable onPress={() => next(false)} style={styles.skip}>
        <AppText variant="body" color={palette.textPrimary}>
          {t('common.skip')}
        </AppText>
      </Pressable>
      <Button title={t('common.continue')} onPress={() => next(true)} disabled={selected.length === 0} />
    </FlowScreen>
  );
}

const styles = StyleSheet.create({
  options: { marginTop: spacing.xxl, gap: spacing.md },
  fill: { flex: 1, minHeight: spacing.xl },
  skip: { alignSelf: 'center', padding: spacing.sm, marginBottom: spacing.md },
});
