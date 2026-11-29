"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { User } from "@/types";
import {
  DEMO_USER_EMAIL,
  DEMO_USER_ID,
  LEGACY_DEMO_USER_EMAIL,
} from "@/services/mockData";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  setSessionUser: (user: User | null, remember?: boolean) => void;
  updateUser: (partial: Partial<User>) => void;
  logout: () => void;
}

const AUTH_STORAGE_KEY = "uangku_active_user";
const AUTH_CHANGE_EVENT = "uangku-auth-change";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function subscribeAuth(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

function getAuthSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  const raw =
    window.localStorage.getItem(AUTH_STORAGE_KEY) ||
    window.sessionStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    const user = JSON.parse(raw) as User;
    if (
      user.user_id === DEMO_USER_ID &&
      (user.nama === "Nadia Putri" || user.email === LEGACY_DEMO_USER_EMAIL)
    ) {
      if (user.nama === "Nadia Putri") {
        user.nama = "Melia Fransiska Sung";
      }
      if (user.email === LEGACY_DEMO_USER_EMAIL) {
        user.email = DEMO_USER_EMAIL;
      }
      const updated = JSON.stringify(user);
      if (window.localStorage.getItem(AUTH_STORAGE_KEY)) {
        window.localStorage.setItem(AUTH_STORAGE_KEY, updated);
      } else {
        window.sessionStorage.setItem(AUTH_STORAGE_KEY, updated);
      }
      return updated;
    }
  } catch {
    return raw;
  }
  return raw;
}

function getServerAuthSnapshot(): string | null {
  return null;
}

const emptySubscribe = () => () => {};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const rawUser = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getServerAuthSnapshot
  );

  const user = useMemo<User | null>(() => {
    if (!rawUser) return null;
    try {
      return JSON.parse(rawUser) as User;
    } catch {
      return null;
    }
  }, [rawUser]);

  const emitChange = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
    }
  };

  const setSessionUser = useCallback(
    (nextUser: User | null, remember = true) => {
      if (typeof window === "undefined") return;
      if (!nextUser) {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
        window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
        emitChange();
        return;
      }
      const serialized = JSON.stringify(nextUser);
      if (remember) {
        window.localStorage.setItem(AUTH_STORAGE_KEY, serialized);
        window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
      } else {
        window.sessionStorage.setItem(AUTH_STORAGE_KEY, serialized);
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      }
      emitChange();
    },
    []
  );

  const updateUser = useCallback(
    (partial: Partial<User>) => {
      if (typeof window === "undefined" || !user) return;
      const merged = { ...user, ...partial };
      const serialized = JSON.stringify(merged);
      if (window.localStorage.getItem(AUTH_STORAGE_KEY)) {
        window.localStorage.setItem(AUTH_STORAGE_KEY, serialized);
      } else {
        window.sessionStorage.setItem(AUTH_STORAGE_KEY, serialized);
      }
      emitChange();
    },
    [user]
  );

  const logout = useCallback(() => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    emitChange();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: !isHydrated,
        setSessionUser,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }
  return ctx;
}
