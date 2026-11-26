import { Screen, ScreenHeader } from '@/shared/ui';
import { useTranslation } from '@/shared/i18n';
import { HissExerciseView } from '@/features/breath';
import type { RootScreenProps } from '@/app/navigation/types';

export function HissExerciseScreen({ navigation, route }: RootScreenProps<'HissExercise'>) {
  const { t } = useTranslation();
  return (
    <Screen>
      <ScreenHeader title={t('breath.title')} subtitle={t('breath.subtitle')} onBack={navigation.goBack} />
      <HissExerciseView onDone={navigation.goBack} autoStart={route.params?.intro === false} />
    </Screen>
  );
}
