import { FlowScreen } from '@/shared/ui';
import { DetectionFlow, MicCalibrationGate } from '@/features/vocal-range';
import type { OnboardingScreenProps } from '@/app/navigation/types';
import { onboardingProgress } from './steps';

export function LowestNoteScreen({ navigation }: OnboardingScreenProps<'Lowest'>) {
  return (
    <FlowScreen onBack={navigation.goBack} progress={onboardingProgress('Lowest')} scroll={false}>
      <MicCalibrationGate>
        <DetectionFlow direction="low" onCaptured={(low) => navigation.navigate('Highest', { low })} />
      </MicCalibrationGate>
    </FlowScreen>
  );
}
