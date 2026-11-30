import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { authApi } from '../api';
import type { CurrentUser, LoginResponse } from '../types';
import { parseRole, roleHomePath } from '../utils/format';

interface AuthContextValue {
  user: CurrentUser | null;
  token: string | null;
  isAuthenticated: boolean;
  requiresPasswordChange: boolean;
  login: (email: string, password: string) => Promise<string>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function decodeJwtClaims(token: string | null): Record<string, unknown> | null {
  if (!token) return null;

  try {
    const [, payload] = token.split('.');
    if (!payload) return null;
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = window.atob(normalized);
    return JSON.parse(decoded) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function getRequiresPasswordChange(token: string | null, fallback?: boolean): boolean {
  if (typeof fallback === 'boolean') return fallback;

  const claims = decodeJwtClaims(token);
  if (!claims) return false;

  const value = claims.requiresPasswordChange ?? claims.requires_password_change ?? claims.passwordChangeRequired ?? claims.forceChangePassword;
  return value === true || value === 'true' || value === 1 || value === '1';
}

function loadStoredUser(): CurrentUser | null {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CurrentUser;
    return {
      ...parsed,
      role: parseRole(parsed.role as never),
      requiresPasswordChange: parsed.requiresPasswordChange ?? false,
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<CurrentUser | null>(() => loadStoredUser());

  const login = useCallback(async (email: string, password: string) => {
    const response: LoginResponse = await authApi.login(email, password);
    const requiresPasswordChange = response.requiresPasswordChange ?? getRequiresPasswordChange(response.token);
    const currentUser: CurrentUser = {
      userId: response.userId,
      email: response.email,
      role: parseRole(response.role),
      requiresPasswordChange,
    };
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(currentUser));
    setToken(response.token);
    setUser(currentUser);
    return requiresPasswordChange ? '/force-change-password' : roleHomePath(currentUser.role);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: !!token && !!user,
      requiresPasswordChange: user?.requiresPasswordChange ?? getRequiresPasswordChange(token),
      login,
      logout,
    }),
    [user, token, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
