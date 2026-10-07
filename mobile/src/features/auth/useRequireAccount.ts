import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '../../store/auth';

/**
 * Opens the login screen on top of the current one. After signing in the user
 * is returned here (`returnTo=1` makes the login screen go back instead of home).
 */
export function useRequireAccount() {
  const router = useRouter();
  const signedIn = useAuth((s) => s.status === 'signedIn');

  const openLogin = useCallback(
    (mode: 'login' | 'signup' = 'login') => {
      router.push(`/${mode}?returnTo=1` as never);
    },
    [router],
  );

  return { signedIn, openLogin };
}
