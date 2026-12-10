import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, ApiError, loadToken, setToken, setUnauthorizedHandler } from './api';
import type { User } from './types';

type LoginInput = { email: string; password: string; code?: string };

type AuthState = {
  user: User | null;
  loading: boolean;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  can: (permission: string) => boolean;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  const clear = useCallback(async () => {
    await setToken(null);
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(() => void clear());

    (async () => {
      try {
        if (await loadToken()) {
          setUser((await api<{ data: User }>('/me')).data);
        }
      } catch (error) {
        // An unreachable server keeps the stored token; anything else means it is no longer valid.
        if (!(error instanceof ApiError) || error.status !== 0) {
          await clear();
        }
      } finally {
        setLoading(false);
      }
    })();

    return () => setUnauthorizedHandler(null);
  }, [clear]);

  const login = useCallback(async (input: LoginInput) => {
    const result = await api<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: { ...input, code: input.code || undefined, device_name: 'mobile' },
    });
    await setToken(result.token);
    setUser(result.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // Sign out locally even if the server cannot be reached.
    }
    await clear();
  }, [clear]);

  const value = useMemo<AuthState>(
    () => ({ user, loading, login, logout, can: (permission) => user?.permissions[permission] === true }),
    [user, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
