import { create } from 'zustand';
import { ApiError, setAuthToken, setUnauthorizedHandler } from '../services/api';
import * as authApi from '../services/authService';
import type { User } from '../services/authService';
import * as storage from '../services/secureStorage';
import { useTripPlan } from './tripPlan';

const TOKEN_KEY = 'yv.session.token';
const USER_KEY = 'yv.session.user';
const ONBOARDED_KEY = 'yv.onboarded';

type Status = 'loading' | 'signedOut' | 'signedIn';

type AuthStore = {
  status: Status;
  user: User | null;
  hasOnboarded: boolean;
  /** Restores the saved session on launch. Safe to call more than once. */
  hydrate: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (displayName: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
};

let hydration: Promise<void> | null = null;

async function persistSession(session: authApi.AuthSession) {
  setAuthToken(session.token);
  await Promise.all([
    storage.setItem(TOKEN_KEY, session.token),
    storage.setItem(USER_KEY, JSON.stringify(session.user)),
  ]);
}

async function clearSession() {
  setAuthToken(null);
  await Promise.all([storage.removeItem(TOKEN_KEY), storage.removeItem(USER_KEY)]);
}

function parseUser(raw: string | null): User | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export const useAuth = create<AuthStore>((set, get) => ({
  status: 'loading',
  user: null,
  hasOnboarded: false,

  hydrate: () => {
    hydration ??= (async () => {
      const [token, cachedUser, onboarded] = await Promise.all([
        storage.getItem(TOKEN_KEY).catch(() => null),
        storage.getItem(USER_KEY).catch(() => null),
        storage.getItem(ONBOARDED_KEY).catch(() => null),
      ]);
      const hasOnboarded = onboarded === '1';

      if (!token) {
        set({ status: 'signedOut', user: null, hasOnboarded });
        return;
      }

      setAuthToken(token);
      try {
        const user = await authApi.fetchMe();
        await storage.setItem(USER_KEY, JSON.stringify(user));
        set({ status: 'signedIn', user, hasOnboarded: true });
        void useTripPlan.getState().loadSaved();
      } catch (err) {
        const offlineUser = parseUser(cachedUser);
        // Offline or server down: keep the user signed in with what we know.
        if (!(err instanceof ApiError && err.status === 401) && offlineUser) {
          set({ status: 'signedIn', user: offlineUser, hasOnboarded: true });
          return;
        }
        await clearSession();
        set({ status: 'signedOut', user: null, hasOnboarded });
      }
    })();
    return hydration;
  },

  signIn: async (email, password) => {
    const session = await authApi.login(email, password);
    await persistSession(session);
    set({ status: 'signedIn', user: session.user });
    void useTripPlan.getState().loadSaved();
  },

  signUp: async (displayName, email, password) => {
    const session = await authApi.register(displayName, email, password);
    await persistSession(session);
    set({ status: 'signedIn', user: session.user });
    void useTripPlan.getState().loadSaved();
  },

  signOut: async () => {
    await clearSession();
    useTripPlan.getState().clearSaved();
    set({ status: 'signedOut', user: null });
  },

  completeOnboarding: async () => {
    if (get().hasOnboarded) return;
    set({ hasOnboarded: true });
    await storage.setItem(ONBOARDED_KEY, '1').catch(() => undefined);
  },
}));

setUnauthorizedHandler(() => {
  if (useAuth.getState().status === 'signedIn') void useAuth.getState().signOut();
});

/** "Krishna" from "Krishna Patel", falling back to the email name. */
export function firstName(user: User | null): string {
  const name = user?.displayName?.trim() || user?.email.split('@')[0] || '';
  return name.split(/\s+/)[0] ?? '';
}

export function initials(user: User | null): string {
  const name = user?.displayName?.trim() || user?.email || '?';
  const parts = name.split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
}
