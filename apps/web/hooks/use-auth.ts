"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { authApi } from "../features/auth/api/auth";

interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: string;
}

interface UseAuthReturn {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    displayName?: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const TOKEN_KEY = "devatlas_access_token";
const REFRESH_KEY = "devatlas_refresh_token";

function getStoredTokens(): {
  accessToken: string | null;
  refreshToken: string | null;
} {
  if (typeof window === "undefined")
    return { accessToken: null, refreshToken: null };
  return {
    accessToken: localStorage.getItem(TOKEN_KEY),
    refreshToken: localStorage.getItem(REFRESH_KEY),
  };
}

function storeTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
}

function clearTokens() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export function useAuth(): UseAuthReturn {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSession = useCallback(async () => {
    const { accessToken, refreshToken } = getStoredTokens();
    if (!accessToken && !refreshToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      if (accessToken) {
        const userData = await authApi.getMe(accessToken);
        setUser(userData);
        setError(null);
        setLoading(false);
        return;
      }
    } catch {
      // Token expired, try refresh
    }

    if (refreshToken) {
      try {
        const { user: userData, tokens } = await authApi.refresh(refreshToken);
        storeTokens(tokens.accessToken, tokens.refreshToken);
        setUser(userData);
        setError(null);
      } catch {
        clearTokens();
        setUser(null);
      }
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (email: string, password: string) => {
    setError(null);
    setLoading(true);
    try {
      const { user: userData, tokens } = await authApi.login(email, password);
      storeTokens(tokens.accessToken, tokens.refreshToken);
      setUser(userData);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(
    async (email: string, password: string, displayName?: string) => {
      setError(null);
      setLoading(true);
      try {
        const { user: userData, tokens } = await authApi.register(
          email,
          password,
          displayName,
        );
        storeTokens(tokens.accessToken, tokens.refreshToken);
        setUser(userData);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Registration failed";
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    const { refreshToken } = getStoredTokens();
    if (refreshToken) {
      try {
        await authApi.logout(refreshToken);
      } catch {
        // Ignore logout errors
      }
    }
    clearTokens();
    setUser(null);
    router.push("/");
    router.refresh();
  }, [router]);

  return { user, loading, error, login, register, logout, refreshSession };
}
