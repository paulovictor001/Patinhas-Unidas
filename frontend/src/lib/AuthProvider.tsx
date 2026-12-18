import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError } from "./api";
import { auth, type AuthUser } from "./auth";
import { AuthContext, type AuthContextValue } from "./authContext";
import { clearTokens, getRefreshToken } from "./tokenStore";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(() => Boolean(getRefreshToken()));

  const refreshUser = async () => {
    try {
      const current = await auth.me();
      setUser(current);
      return current;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setUser(null);
      return null;
    }
  };

  useEffect(() => {
    let active = true;
    if (!getRefreshToken()) {
      clearTokens();
      return () => { active = false; };
    }
    auth.me()
      .then((current) => { if (active) setUser(current); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    login: async (credentials) => {
      const current = await auth.login(credentials);
      setUser(current);
      return current;
    },
    register: async (data) => {
      const current = await auth.register(data);
      setUser(current);
      return current;
    },
    logout: async () => {
      try {
        await auth.logout();
      } finally {
        setUser(null);
      }
    },
    refreshUser,
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
