"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ApiClientError,
  apiFetch,
  refreshAuthSessionWithStatus,
  setAccessToken,
} from "@/lib/api";
import {
  AuthMeData,
  AuthSessionData,
  AuthUser,
  ROLE_DASHBOARD_PATH,
} from "@/types";

interface AuthContextValue {
  user: AuthUser | null;
  profile: Record<string, unknown> | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  inactiveReason: string | null;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<AuthUser | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [inactiveReason, setInactiveReason] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const hydrateFromBackend = useCallback(async () => {
    const refreshResult = await refreshAuthSessionWithStatus();

    if (refreshResult.status === "inactive") {
      setUser(null);
      setProfile(null);
      setInactiveReason(refreshResult.message);
      if (pathname !== "/inactive") {
        router.replace("/inactive");
      }
      return null;
    }

    if (refreshResult.status !== "ok") {
      setUser(null);
      setProfile(null);
      return null;
    }

    try {
      const meResponse = await apiFetch<AuthMeData>("/auth/me", {}, false);
      setInactiveReason(null);
      setUser(meResponse.data.user);
      setProfile(meResponse.data.profile);
      return meResponse.data.user;
    } catch (error) {
      setAccessToken(null);
      setUser(null);
      setProfile(null);
      if (error instanceof ApiClientError && error.status === 403) {
        setInactiveReason(error.message);
        if (pathname !== "/inactive") {
          router.replace("/inactive");
        }
      }
      return null;
    }
  }, [pathname, router]);

  useEffect(() => {
    let active = true;
    (async () => {
      await hydrateFromBackend();
      if (active) {
        setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
    // Run session restoration once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setInactiveReason(null);

    try {
      const response = await apiFetch<AuthSessionData>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      setAccessToken(response.data.accessToken);
      setUser(response.data.user);

      try {
        const meResponse = await apiFetch<AuthMeData>("/auth/me", {}, false);
        setUser(meResponse.data.user);
        setProfile(meResponse.data.profile);
        return meResponse.data.user;
      } catch {
        setProfile(null);
        return response.data.user;
      }
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 403) {
        setAccessToken(null);
        setUser(null);
        setProfile(null);
        setInactiveReason(error.message);
      }
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch<null>("/auth/logout", { method: "POST" }, false);
    } catch {
      // Clear local session state even if logout request fails
    } finally {
      setAccessToken(null);
      setUser(null);
      setProfile(null);
      setInactiveReason(null);
      router.replace("/login");
    }
  }, [router]);

  const refreshSession = useCallback(async () => {
    return hydrateFromBackend();
  }, [hydrateFromBackend]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      isLoading,
      isAuthenticated: Boolean(user),
      inactiveReason,
      login,
      logout,
      refreshSession,
    }),
    [user, profile, isLoading, inactiveReason, login, logout, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

export function getDashboardPathForUser(user: AuthUser): string {
  return ROLE_DASHBOARD_PATH[user.role];
}
