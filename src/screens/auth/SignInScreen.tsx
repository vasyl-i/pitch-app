import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LottieView from 'lottie-react-native';
import { AppText, Screen } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { AuthStackParamList } from '@/app/navigation/types';
import { useSocialSignIn } from './useSocialSignIn';
import { ProviderButton } from './ui/ProviderButton';

// bundled .lottie: decoded natively (see RoundVisuals)
const LOVE_IT = require('../../../assets/lottie/love-it.lottie');
const MASCOT_SIZE = 240;

export function SignInScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { appleAvailable, loading, signIn } = useSocialSignIn();
  const label = (key: 'apple' | 'google' | 'email') => (loading ? t('auth.signIn.signingIn') : t(`auth.signIn.${key}`));

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="headline" weight="bold">
          {t('auth.signIn.title')}
        </AppText>
        <AppText variant="body" color={palette.textSecondary}>
          {t('auth.signIn.subtitle')}
        </AppText>
      </View>

      <View style={styles.hero}>
        <LottieView source={LOVE_IT as unknown as { uri: string }} autoPlay loop style={styles.mascot} />
      </View>

      <View style={styles.actions}>
        {appleAvailable && <ProviderButton light icon="logo-apple" label={label('apple')} disabled={loading} onPress={() => signIn('apple')} />}
        <ProviderButton icon="logo-google" label={label('google')} disabled={loading} onPress={() => signIn('google')} />
        <ProviderButton icon="mail" label={label('email')} disabled={loading} onPress={() => navigation.navigate('EmailEntry')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm, paddingTop: spacing.xl },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  mascot: { width: MASCOT_SIZE, height: MASCOT_SIZE },
  actions: { gap: spacing.md, paddingBottom: spacing.xxl },
});
