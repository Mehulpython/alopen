// ═══════════════════════════════════════════════════════════════
// ALOPEN — Auth Context
// Global auth state with secure token persistence
// ═══════════════════════════════════════════════════════════════

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { setToken as setApiToken } from '../services/api';
import * as authService from '../services/api';
import type { User } from '../types';

// Simple secure storage interface (replace with expo-secure-store in real app)
const SecureStorage = {
  async save(key: string, value: string) {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(`alopen_${key}`, value);
      }
    } catch {}
  },
  async get(key: string): Promise<string | null> {
    try {
      if (typeof window !== 'undefined') {
        return localStorage.getItem(`alopen_${key}`);
      }
    } catch {}
    return null;
  },
  async delete(key: string) {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(`alopen_${key}`);
      }
    } catch {}
  },
};

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  // Restore session on mount
  useEffect(() => {
    restoreSession();
  }, []);

  const restoreSession = async () => {
    try {
      const token = await SecureStorage.get('token');
      if (token) {
        setApiToken(token);
        const { user } = await authService.getMe();
        setState({ user, isLoading: false, isAuthenticated: true });
      } else {
        setState({ user: null, isLoading: false, isAuthenticated: false });
      }
    } catch {
      await SecureStorage.delete('token');
      setApiToken(null);
      setState({ user: null, isLoading: false, isAuthenticated: false });
    }
  };

  const login = useCallback(async (email: string, password: string) => {
    const result = await authService.login(email, password);
    if (result.token) {
      await SecureStorage.save('token', result.token);
    }
    if (result.user) {
      setState({ user: result.user, isLoading: false, isAuthenticated: true });
    }
  }, []);

  const signup = useCallback(async (email: string, username: string, password: string) => {
    const result = await authService.signup(email, username, password);
    if (result.token) {
      await SecureStorage.save('token', result.token);
    }
    if (result.user) {
      setState({ user: result.user, isLoading: false, isAuthenticated: true });
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    await SecureStorage.delete('token');
    setApiToken(null);
    setState({ user: null, isLoading: false, isAuthenticated: false });
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { user } = await authService.getMe();
      setState((prev) => ({ ...prev, user }));
    } catch {}
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        signup,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
