import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import type { AdminAuthStatus } from '../types/agency';

interface AuthContextValue {
  token: string | null;
  status: AdminAuthStatus & { dbMode?: string };
  checking: boolean;
  refreshStatus: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  bootstrap: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_STORAGE_KEY = 'datawyn.admin.token';

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Storage unavailable (private mode etc.) — session still works in-memory.
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(readStoredToken);
  const [status, setStatus] = useState<AdminAuthStatus & { dbMode?: string }>({
    configuredViaEnv: false,
    initialized: true,
    authenticated: false,
  });
  const [checking, setChecking] = useState(true);

  const refreshStatus = useCallback(async () => {
    setChecking(true);
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch('/api/admin/auth/status', { headers });
      if (res.ok) {
        const nextStatus = (await res.json()) as AdminAuthStatus & { dbMode?: string };
        setStatus(nextStatus);
        if (!nextStatus.authenticated && token) {
          setToken(null);
          storeToken(null);
        }
      }
    } finally {
      setChecking(false);
    }
  }, [token]);

  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    // Only hit the auth-status endpoint on admin routes — public visitors
    // never need it, and skipping it removes a request from every page load.
    if (!isAdminRoute) {
      setChecking(false);
      return;
    }
    void refreshStatus();
  }, [isAdminRoute, refreshStatus]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const body = (await res.json()) as { token?: string; adminEmail?: string; error?: string };
    if (!res.ok || !body.token) {
      return { ok: false, error: body.error || 'Authentication failed.' };
    }
    setToken(body.token);
    storeToken(body.token);
    setStatus((prev) => ({
      ...prev,
      authenticated: true,
      initialized: true,
      adminEmail: body.adminEmail,
    }));
    return { ok: true };
  }, []);

  const bootstrap = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/admin/auth/bootstrap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const body = (await res.json()) as { token?: string; adminEmail?: string; error?: string };
    if (!res.ok || !body.token) {
      return { ok: false, error: body.error || 'Unable to claim admin access.' };
    }
    setToken(body.token);
    storeToken(body.token);
    setStatus((prev) => ({
      ...prev,
      authenticated: true,
      initialized: true,
      adminEmail: body.adminEmail,
    }));
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    storeToken(null);
    setStatus((prev) => ({ ...prev, authenticated: false }));
  }, []);

  const authFetch = useCallback(
    async (url: string, init?: RequestInit) => {
      const headers = new Headers(init?.headers || {});
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (init?.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(url, { ...init, headers });
    },
    [token]
  );

  return (
    <AuthContext.Provider
      value={{ token, status, checking, refreshStatus, login, bootstrap, logout, authFetch }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
