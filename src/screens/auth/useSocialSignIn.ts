import { useState } from 'react';
import { Alert, Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { reportSignInError, trackSignInAttempt, trackSignInSuccess, useAuthStore } from '@/features/auth';
import { t } from '@/shared/i18n';

/**
 * Resolved once at module load. App.tsx waits for this before hiding the
 * splash screen, so by the time SignInScreen renders the value is settled.
 */
let appleAvailable = false;
if (Platform.OS === 'ios') {
  AppleAuthentication.isAvailableAsync().then((v) => {
    appleAvailable = v;
  });
}

/** Apple / Google sign-in with tracking and error alerts */
export function useSocialSignIn() {
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const signInWithApple = useAuthStore((s) => s.signInWithApple);
  const [loading, setLoading] = useState(false);

  const signIn = async (provider: 'google' | 'apple') => {
    setLoading(true);
    trackSignInAttempt(provider);
    try {
      await (provider === 'google' ? signInWithGoogle() : signInWithApple());
      trackSignInSuccess(provider);
    } catch (e: unknown) {
      const message = reportSignInError(provider, e);
      if (message) Alert.alert(t('auth.signIn.failed'), message);
    } finally {
      setLoading(false);
    }
  };

  return { appleAvailable, loading, signIn };
}
