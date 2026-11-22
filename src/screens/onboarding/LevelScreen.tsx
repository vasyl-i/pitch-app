/**
 * "How much singing experience do you have?" — the last onboarding step, and
 * a one-time question for singers who onboarded before it existed.
 *
 * New singers go straight into their first practice day, whatever they
 * answer; it measures the level of someone who isn't sure. An existing singer
 * who picks a level gets a weekly plan rebuilt for it right away.
 */
import { useState, type ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NavigationProp } from '@react-navigation/native';
import type { SvgProps } from 'react-native-svg';
import { LEVEL_DAILY_MINUTES, LEVEL_EXPERIENCE, useLevelStore, usePreferencesStore, type LevelChoice } from '@/features/learning';
import { useProfileStore } from '@/entities/profile';
import { AppText, Button, FlowHeading, FlowScreen } from '@/shared/ui';
import { palette, radii, spacing } from '@/shared/theme';
import { translatedRecord, useTranslation } from '@/shared/i18n';
import { track } from '@/shared/lib/analytics';
import type { OnboardingScreenProps, RootScreenProps, RootStackParamList } from '@/app/navigation/types';
import MicGradient from '../../../assets/svg/expreience-icons/MicGradient';
import StarGradient from '../../../assets/svg/expreience-icons/StarGradient';
import RockGradient from '../../../assets/svg/expreience-icons/RockGradient';
import NotesGradient from '../../../assets/svg/expreience-icons/NotesGradient';
import { openFirstDay, rebuildPlanForLevel } from '../session/firstDay';
import { OptionRow } from './ui/OptionRow';
import { onboardingProgress } from './steps';
import { AttentionIcon } from '../../../assets/svg';

const OPTIONS: { id: LevelChoice; Icon: ComponentType<SvgProps> }[] = [
  { id: 'newbie', Icon: MicGradient },
  { id: 'rising-star', Icon: StarGradient },
  { id: 'headliner', Icon: RockGradient },
  { id: 'unsure', Icon: NotesGradient },
];

const TITLES = translatedRecord<LevelChoice>({
  newbie: 'onboarding.level.newbieTitle',
  'rising-star': 'onboarding.level.risingStarTitle',
  headliner: 'onboarding.level.headlinerTitle',
  unsure: 'onboarding.level.unsureTitle',
});

const DETAILS = translatedRecord<LevelChoice>({
  newbie: 'onboarding.level.newbieDetail',
  'rising-star': 'onboarding.level.risingStarDetail',
  headliner: 'onboarding.level.headlinerDetail',
  unsure: 'onboarding.level.unsureDetail',
});

/** remember the answer; a known level also sets the `experience` preference and the day's length */
function saveChoice(choice: LevelChoice, onboarding: boolean) {
  useLevelStore.getState().choose(choice);
  if (choice !== 'unsure') {
    usePreferencesStore.getState().setPreferences({ experience: LEVEL_EXPERIENCE[choice], dailyMinutes: LEVEL_DAILY_MINUTES[choice] });
  }
  track('level_chosen', { level: choice, onboarding });
}

function LevelQuestion({ onBack, progress, note, startsFirstDay, onSubmit }: {
  onBack?: () => void;
  progress?: { step: number; total: number };
  /** a highlighted line on why we are asking, under the heading (outside onboarding) */
  note?: string;
  /** whether every answer leads into the first practice day (onboarding) */
  startsFirstDay: boolean;
  onSubmit: (choice: LevelChoice) => void;
}) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<LevelChoice | null>(null);
  const toFirstDay = startsFirstDay || selected === 'unsure';

  return (
    <FlowScreen onBack={onBack} progress={progress}>
      <FlowHeading title={t('onboarding.level.title')} subtitle={t('onboarding.level.subtitle')} />
      <View style={[styles.options, note !== undefined && styles.optionsAfterNote]}>
        {OPTIONS.map(({ id, Icon }) => (
          <OptionRow key={id} Icon={Icon} title={TITLES[id]} subtitle={DETAILS[id]} selected={selected === id} onPress={() => setSelected(id)} />
        ))}
      </View>
        {note !== undefined && (
            <View style={styles.note}>
                <AttentionIcon  />
                <AppText variant="small" weight="medium" color={palette.accent} gradient={false} style={styles.noteText}>
                    {note}
                </AppText>
            </View>
        )}
      <View style={styles.fill} />
      <Button
        title={toFirstDay ? t('onboarding.level.startFirst') : t('common.continue')}
        disabled={selected === null}
        onPress={() => selected && onSubmit(selected)}
      />
    </FlowScreen>
  );
}

/** onboarding's last step: answer, then straight into the first exercise */
export function LevelScreen({ navigation }: OnboardingScreenProps<'Level'>) {
  const completeOnboarding = useProfileStore((s) => s.completeOnboarding);
  return (
    <LevelQuestion
      onBack={navigation.goBack}
      progress={onboardingProgress('Level')}
      startsFirstDay
      onSubmit={(choice) => {
        saveChoice(choice, true);
        // the root stack's navigation: the first exercise replaces onboarding as a whole
        const root = navigation.getParent<NavigationProp<RootStackParamList>>() ?? navigation;
        openFirstDay(root as NavigationProp<RootStackParamList>, () => {
          completeOnboarding();
          track('onboarding_completed');
        });
      }}
    />
  );
}

/** asked once of a singer who onboarded before the question existed */
export function LevelCheckScreen({ navigation }: RootScreenProps<'LevelCheck'>) {
  const { t } = useTranslation();
  return (
    <LevelQuestion
      note={t('onboarding.level.updateNote')}
      startsFirstDay={false}
      onSubmit={(choice) => {
        saveChoice(choice, false);
        if (choice === 'unsure') return openFirstDay(navigation as unknown as NavigationProp<RootStackParamList>);
        rebuildPlanForLevel(choice);
        navigation.replace('Main', { screen: 'HomeTab', params: { screen: 'Today' } });
      }}
    />
  );
}

const styles = StyleSheet.create({
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    // backgroundColor: palette.accentTint,
  },
  noteText: { flex: 1 },
  options: { marginTop: spacing.xxl, gap: spacing.md },
  optionsAfterNote: { marginTop: spacing.xl },
  fill: { flex: 1, minHeight: spacing.xl },
});
