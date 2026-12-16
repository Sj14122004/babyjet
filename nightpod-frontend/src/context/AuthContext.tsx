import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ApiError, setUnauthorizedHandler } from '@/api/client';
import { clearSession, getSession, loadSession } from '@/api/session';
import { configError } from '@/config';
import * as authService from '@/services/auth.service';
import type { User } from '@/types';

export type AuthState =
  | { status: 'loading' }
  /** `byChoice`: the person pressed "Sign out", rather than never signing in or the session ending. */
  | { status: 'signedOut'; notice?: string; byChoice?: boolean }
  | { status: 'unreachable'; message: string }
  | { status: 'signedIn'; user: User };

interface AuthValue {
  state: AuthState;
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  register: (input: authService.RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  retry: () => void;
}

const Ctx = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  // Restore the saved session on launch.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (configError) return setState({ status: 'signedOut' });
      setState({ status: 'loading' });
      const session = await loadSession();
      if (session.kind === 'none') return setState({ status: 'signedOut' });
      try {
        const user = await authService.me();
        if (!cancelled) setState({ status: 'signedIn', user });
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.isUnauthorized) {
          await clearSession();
          setState({ status: 'signedOut' });
        } else {
          setState({ status: 'unreachable', message: err instanceof ApiError ? err.message : 'Something went wrong.' });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  // Any 401 on a signed-in request means the session expired.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (getSession().kind === 'none') return;
      void clearSession();
      setState({ status: 'signedOut', notice: 'Your session expired. Please sign in again.' });
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const user = await authService.login(email, password);
    setState({ status: 'signedIn', user });
    return user;
  }, []);

  const register = useCallback(async (input: authService.RegisterInput) => {
    const user = await authService.register(input);
    setState({ status: 'signedIn', user });
    return user;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setState({ status: 'signedOut', byChoice: true });
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      state,
      user: state.status === 'signedIn' ? state.user : null,
      login,
      register,
      logout,
      retry: () => setAttempt((n) => n + 1),
    }),
    [state, login, register, logout],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}
