import { useCallback } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';

/** Navigation shared by the login and sign-up screens. */
export function useAuthExit() {
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const returning = returnTo === '1';

  /** Back to where the user came from, or home if they arrived directly. */
  const leave = useCallback(() => {
    if (returning && router.canGoBack()) router.back();
    else router.replace('/home');
  }, [returning, router]);

  const switchTo = useCallback(
    (mode: 'login' | 'signup') => {
      router.replace((returning ? `/${mode}?returnTo=1` : `/${mode}`) as never);
    },
    [returning, router],
  );

  return { leave, switchTo };
}
