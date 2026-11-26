import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { SkillCategory, SkillId } from '@/features/learning';
import type { PaywallSource, PremiumFeature } from '@/features/subscription';
import type { DetectionResult } from '@/features/vocal-range';

/** The Home tab: the dashboard — overall progress, weekly streak, and the two entry points. */
export type HomeStackParamList = {
  Today: undefined;
};

/** The Sing tab: guided daily practice, plus singing along to an uploaded instrumental. */
export type SingStackParamList = {
  SingHub: undefined;
  InstrumentalUpload: undefined;
  InstrumentalAnalyzing: { trackId: string };
};

/** The Exercises tab: ear-training, launched freely outside the guided lesson. */
export type ExercisesStackParamList = {
  ExercisesHub: undefined;
};

/** what the share screen turns into a story image */
export type ShareStory =
  | {
      /** one phrase's result (from the results screen) */
      kind: 'phrase';
      title: string;
      /** "Warm-up · 1 min · Easy" */
      meta: string;
      score: number;
      avgCents: number;
      rhythm: number;
      stability: number;
      notesOnPitch: number;
      notesTotal: number;
    }
  | {
      /** today's practice (from the practice-complete screen) */
      kind: 'day';
      /** for analytics: not on the image */
      streak: number;
      exerciseCount: number;
      /** lesson steps done today */
      steps: number;
      /** 0–100, null when nothing was sung */
      pitchAccuracy: number | null;
      perfectNotes: number;
      /** 0–100, null when no piano-roll exercise was sung */
      rhythm: number | null;
    };

/** A Progress-tab number with a history to chart: a skill's mastery, or an all-time count. */
export type HistoryMetric = SkillId | 'perfect-notes' | 'practice-days' | 'practice-time';

/** The Progress tab: stats, calendar, the last 7 days, each number's history, and the journey. */
export type ProgressStackParamList = {
  ProgressOverview: undefined;
  StatHistory: { metric: HistoryMetric };
  PerfectExercises: undefined;
  JourneyOverview: undefined;
  JourneyArea: { category: SkillCategory };
};

/** The Account tab: just the top-level list; sub-screens live in the root stack. */
export type ProfileStackParamList = {
  ProfileHome: undefined;
};

/** First-launch onboarding: welcome → voice detection → results → goals → reminder → level. */
export type OnboardingStackParamList = {
  Welcome: undefined;
  /** Educational interstitial — not currently wired into the flow */
  Lowest: undefined;
  Highest: { low: DetectionResult };
  Results: { low: DetectionResult; high: DetectionResult };
  Goals: undefined;
  Reminder: undefined;
  /** "How much singing experience do you have?", then the first practice day */
  Level: undefined;
  RangeStart: undefined;
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  SingTab: NavigatorScreenParams<SingStackParamList>;
  ExercisesTab: NavigatorScreenParams<ExercisesStackParamList>;
  ProgressTab: NavigatorScreenParams<ProgressStackParamList>;
  AccountTab: NavigatorScreenParams<ProfileStackParamList>;
};

/**
 * Root: onboarding (first launch only), the tabbed app, and the full-screen
 * practice sessions. Sessions live above the tabs so practicing is immersive
 * (no tab bar) and reachable from anywhere — guided from Sing, free from the
 * library or the journey.
 */
export type RootStackParamList = {
  Onboarding: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
  /** the level question, asked once of a singer who onboarded before it existed */
  LevelCheck: undefined;
  /** an ear/voice drill session; guided steps auto-advance the daily lesson */
  /** `intro`: the drill's info screen first (its ⋮ → About); otherwise it starts at once */
  EarSession: { exerciseId: string; difficultyId?: string; guided?: boolean; intro?: boolean };
  /** a staff-practice melody session */
  /** `whole`: sing the whole song rather than its excerpt (library only, never a lesson step) */
  /** `intro: false` skips the info screen (a library row tap starts singing at once) */
  MelodyPractice: { exerciseId: string; guided?: boolean; whole?: boolean; intro?: boolean };
  /** singing along to an uploaded instrumental against its detected key */
  InstrumentalSing: { trackId: string };
  /** end-of-lesson summary for the guided flow */
  PracticeComplete: undefined;
  /** the Premium drill list generated from the singer's own weak spots */
  WeakSpots: undefined;
  /** empty-state placeholder — no notification source is wired up yet */
  Notifications: undefined;
  /**
   * The paywall, presented modally over whatever prompted it. `source` is the
   * gate that sent the user here — it is the primary conversion dimension, so
   * every entry point is required to say where it came from.
   */
  Paywall: { source: PaywallSource; feature?: PremiumFeature };
  /** Full-screen reminder settings — above tabs so no tab bar shows */
  ReminderSettings: undefined;
  LearningPreferences: undefined;
  ExerciseSettings: undefined;
  WeeklyPlan: undefined;
  SoundSettings: undefined;
  LanguageSettings: undefined;
  ManageSubscription: undefined;
  VocalMonitor: undefined;
  /** `intro: false` skips the explanation and starts listening at once (a library row tap) */
  HissExercise: { intro?: boolean } | undefined;
  /** a phrase result or the day's practice as an Instagram-story image */
  ShareResult: ShareStory;
  VocalRangeSettings: undefined;
  RedetectLow: undefined;
  RedetectHigh: { low: DetectionResult };
  RedetectResults: { low: DetectionResult; high: DetectionResult };
  NewPassword: { requireOldPassword?: boolean } | undefined;
  DevMenu: undefined;
  DevCheckEmail: { email: string; password: string };
  DevMicCalibration: undefined;
  DevComponents: undefined;
};

/** Auth screens shown before the user is signed in. */
export type AuthStackParamList = {
  SignIn: undefined;
  EmailEntry: undefined;
  EmailSignIn: { email: string };
  EmailSignUp: { email: string };
  CheckEmail: { email: string; password: string };
  ResetPasswordSent: { email: string };
};

export type AuthScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<AuthStackParamList, T>;

export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

export type HomeScreenProps<T extends keyof HomeStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<HomeStackParamList, T>,
  TabScreenProps<keyof MainTabParamList>
>;

export type SingScreenProps<T extends keyof SingStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<SingStackParamList, T>,
  TabScreenProps<keyof MainTabParamList>
>;

export type ExercisesScreenProps<T extends keyof ExercisesStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<ExercisesStackParamList, T>,
  TabScreenProps<keyof MainTabParamList>
>;

export type ProgressScreenProps<T extends keyof ProgressStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<ProgressStackParamList, T>,
  TabScreenProps<keyof MainTabParamList>
>;

export type ProfileScreenProps<T extends keyof ProfileStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<ProfileStackParamList, T>,
  TabScreenProps<keyof MainTabParamList>
>;

export type OnboardingScreenProps<T extends keyof OnboardingStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<OnboardingStackParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;
