import type { OnboardingStackParamList } from '@/app/navigation/types';

/** the onboarding steps that show progress, in order (the welcome splash shows none) */
const STEPS: readonly (keyof OnboardingStackParamList)[] = [
  'RangeStart',
  'Lowest',
  'Highest',
  'Results',
  'Goals',
  'Reminder',
  'Level',
];

/** the header dashes for an onboarding step */
export function onboardingProgress(route: keyof OnboardingStackParamList): { step: number; total: number } {
  return { step: STEPS.indexOf(route) + 1, total: STEPS.length };
}
