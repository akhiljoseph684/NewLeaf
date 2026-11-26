'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { autoRegisterPushOnLogin, autoUnregisterPushOnLogout } from '@/lib/pushNotifications';

export interface AdminUser {
  _id: string;
  username: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR';
  createdAt: string;
}

interface AuthContextType {
  user: AdminUser | null;
  loading: boolean;
  authState: 'INITIALIZING' | 'VERIFYING' | 'AUTHENTICATED' | 'UNAUTHENTICATED' | 'NETWORK_ERROR' | 'SERVER_ERROR' | 'SESSION_EXPIRED';
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  retry: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<'INITIALIZING' | 'VERIFYING' | 'AUTHENTICATED' | 'UNAUTHENTICATED' | 'NETWORK_ERROR' | 'SERVER_ERROR' | 'SESSION_EXPIRED'>("INITIALIZING");
  const [user, setUser] = useState<AdminUser | null>(null);
  const router = useRouter();

  // Helper to map Axios error to auth state
  const mapErrorToState = (error: any) => {
    if (error.code === 'ECONNABORTED') {
      return 'NETWORK_ERROR'; // timeout treated as network error
    }
    if (!error.response) {
      return 'NETWORK_ERROR';
    }
    const status = error.response.status;
    if (status === 401) return 'SESSION_EXPIRED';
    if (status === 403) return 'UNAUTHENTICATED';
    if (status >= 500) return 'SERVER_ERROR';
    return 'NETWORK_ERROR';
  };

  const refreshUser = async () => {
    setAuthState('VERIFYING');
    try {
      const res = await api.get('/auth/me', { timeout: 10000 });
      if (res.data?.user) {
        setUser(res.data.user);
        setAuthState('AUTHENTICATED');
      } else {
        setUser(null);
        setAuthState('UNAUTHENTICATED');
      }
    } catch (err) {
      const newState = mapErrorToState(err);
      setUser(null);
      setAuthState(newState);
    }
  };

  useEffect(() => {
    // Initial verification on mount
    refreshUser();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data?.user) {
      setUser(res.data.user);
      setAuthState('AUTHENTICATED');
      // Sync push notification registration if enabled
      try {
        await autoRegisterPushOnLogin();
      } catch (e) {
        console.warn('Auto push registration on login skipped:', e);
      }
      router.replace('/overview');
    }
  };

  const logout = async () => {
    try {
      // Unregister push device before clearing session so request is authenticated
      try {
        await autoUnregisterPushOnLogout();
      } catch (e) {
        console.warn('Push unregistration before logout failed:', e);
      }
      await api.post('/auth/logout');
    } finally {
      setUser(null);
      setAuthState('UNAUTHENTICATED');
      router.push('/login');
    }
  };

  // Provide a retry function for UI
  const retry = () => {
    refreshUser();
  };

  return (
    <AuthContext.Provider value={{ user, loading: authState === 'VERIFYING' || authState === 'INITIALIZING', authState, login, logout, refreshUser, retry }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
