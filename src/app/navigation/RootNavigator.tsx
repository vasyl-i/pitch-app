import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useProfileStore } from '@/entities/profile';
import { palette } from '@/shared/theme';
import { InstrumentalSingScreen } from '@/screens/sing';
import { NotificationsScreen } from '@/screens/notifications';
import { LevelCheckScreen } from '@/screens/onboarding';
import {
  LearningPreferencesScreen,
  ExerciseSettingsScreen,
  WeeklyPlanScreen,
  ExercisePickerScreen,
  SoundSettingsScreen,
  LanguageSettingsScreen,
  ReminderSettingsScreen,
} from '@/screens/profile';
import { EarSessionScreen, PracticeCompleteScreen } from '@/screens/session';
import { PaywallScreen } from '@/screens/paywall';
import { WeakSpotsScreen } from '@/screens/weak-spots';
import { ManageSubscriptionScreen } from '@/screens/subscription';
import { StaffPracticeScreen } from '@/screens/staff-practice';
import { NewPasswordScreen, CheckEmailScreen } from '@/screens/auth';
import { VocalMonitorScreen } from '@/screens/vocal-monitor';
import { HissExerciseScreen } from '@/screens/breath';
import { ShareResultScreen } from '@/screens/share-result';
import { VocalRangeSettingsScreen, RedetectLowScreen, RedetectHighScreen, RedetectResultsScreen } from '@/screens/vocal-range';
import type { OnboardingStackParamList, RootStackParamList } from './types';
import { OnboardingNavigator, STACK_OPTIONS } from './stacks';
import { MainTabs } from './MainTabs';
import { useHideSplash } from '../splash';
import { resetToTab } from './resetToTab';
import { useRootReady } from './useRootReady';

export { PasswordResetRedirect } from './PasswordResetRedirect';

// dev-only screens, may not exist in prod builds
const DevMenuScreen = __DEV__ ? require('@/screens/dev/DevMenuScreen').DevMenuScreen : null;
const DevMicCalibrationScreen = __DEV__ ? require('@/screens/dev/DevMicCalibrationScreen').DevMicCalibrationScreen : null;
const DevComponentsScreen = __DEV__ ? require('@/screens/dev/DevComponentsScreen').DevComponentsScreen : null;

const RootStack = createNativeStackNavigator<RootStackParamList>();
const MODAL = { presentation: 'modal' } as const;
const NO_SWIPE_BACK = { gestureEnabled: false } as const;

/**
 * The onboarding flow, which leaves for the tabs on its own when the user
 * finishes it. If instead the server tells us (late) that they had already
 * onboarded, move them to the tabs rather than leave them mid-flow.
 */
function OnboardingHost({ initialRoute }: { initialRoute: keyof OnboardingStackParamList }) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const onboarded = useProfileStore((s) => s.onboardingStep === 'complete');
  const wasOnboarded = useRef(onboarded);
  useEffect(() => {
    if (onboarded && !wasOnboarded.current) {
      const routes = navigation.getState()?.routes;
      if (routes?.[routes.length - 1]?.name === 'Onboarding') resetToTab(navigation, 'HomeTab');
    }
    wasOnboarded.current = onboarded;
  }, [onboarded, navigation]);
  return <OnboardingNavigator initialRoute={initialRoute} />;
}

/** Onboarding or the tabs, plus every full-screen flow pushed over them. */
export function RootNavigator() {
  const { ready, onboarded, onboardingStart, askLevel } = useRootReady();
  useHideSplash(ready);
  if (!ready) return <View style={styles.loading} />;

  return (
    <RootStack.Navigator initialRouteName={!onboarded ? 'Onboarding' : askLevel ? 'LevelCheck' : 'Main'} screenOptions={STACK_OPTIONS}>
      <RootStack.Screen name="Onboarding">{() => <OnboardingHost initialRoute={onboardingStart} />}</RootStack.Screen>
      <RootStack.Screen name="Main" component={MainTabs} />
      <RootStack.Screen name="LevelCheck" component={LevelCheckScreen} options={NO_SWIPE_BACK} />
      {/* full-screen practice: no tab bar, no mid-session wandering */}
      <RootStack.Screen name="EarSession" component={EarSessionScreen} />
      <RootStack.Screen name="MelodyPractice" component={StaffPracticeScreen} options={NO_SWIPE_BACK} />
      <RootStack.Screen name="InstrumentalSing" component={InstrumentalSingScreen} />
      <RootStack.Screen name="PracticeComplete" component={PracticeCompleteScreen} options={NO_SWIPE_BACK} />
      <RootStack.Screen name="WeakSpots" component={WeakSpotsScreen} />
      <RootStack.Screen name="Notifications" component={NotificationsScreen} />
      {/* modal: the paywall always interrupts something else, and must be
          dismissible without losing the user's place */}
      <RootStack.Screen name="Paywall" component={PaywallScreen} options={MODAL} />
      <RootStack.Screen name="ReminderSettings" component={ReminderSettingsScreen} />
      <RootStack.Screen name="LearningPreferences" component={LearningPreferencesScreen} />
      <RootStack.Screen name="ExerciseSettings" component={ExerciseSettingsScreen} />
      <RootStack.Screen name="WeeklyPlan" component={WeeklyPlanScreen} />
      <RootStack.Screen name="ExercisePicker" component={ExercisePickerScreen} />
      <RootStack.Screen name="SoundSettings" component={SoundSettingsScreen} />
      <RootStack.Screen name="LanguageSettings" component={LanguageSettingsScreen} />
      <RootStack.Screen name="ManageSubscription" component={ManageSubscriptionScreen} />
      <RootStack.Screen name="VocalMonitor" component={VocalMonitorScreen} />
      <RootStack.Screen name="HissExercise" component={HissExerciseScreen} />
      <RootStack.Screen name="ShareResult" component={ShareResultScreen} />
      <RootStack.Screen name="VocalRangeSettings" component={VocalRangeSettingsScreen} />
      <RootStack.Screen name="RedetectLow" component={RedetectLowScreen} />
      <RootStack.Screen name="RedetectHigh" component={RedetectHighScreen} />
      <RootStack.Screen name="RedetectResults" component={RedetectResultsScreen} />
      <RootStack.Screen name="NewPassword" component={NewPasswordScreen} options={MODAL} />
      {__DEV__ && DevMenuScreen && (
        <>
          <RootStack.Screen name="DevMenu" component={DevMenuScreen} options={MODAL} />
          {/* the auth stack's screen, reachable here for previewing only */}
          <RootStack.Screen name="DevCheckEmail" component={CheckEmailScreen as never} />
          <RootStack.Screen name="DevMicCalibration" component={DevMicCalibrationScreen} />
          <RootStack.Screen name="DevComponents" component={DevComponentsScreen} />
        </>
      )}
    </RootStack.Navigator>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: palette.background },
});
