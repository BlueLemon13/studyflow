"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { loadState, saveState } from "@/lib/storage/app-state";
import {
  type AppState,
  type Assignment,
  type ThemeId,
  type UserPrefs,
} from "@/types/models";
import { getTheme } from "@/lib/themes";

type AppStateContextValue = {
  state: AppState;
  setPrefs: (patch: Partial<UserPrefs>) => void;
  completeOnboarding: (themeId: ThemeId, displayName?: string) => void;
  addAssignment: (a: Assignment) => void;
  updateAssignment: (id: string, patch: Partial<Assignment>) => void;
  removeAssignment: (id: string) => void;
  hydrated: boolean;
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveState(state);
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const theme = getTheme(state.prefs.themeId);
    const root = document.documentElement;
    Object.entries(theme.vars).forEach(([k, v]) => {
      root.style.setProperty(k, v);
    });
    root.style.backgroundColor = "var(--bg)";
    root.style.color = "var(--accent)";
  }, [state.prefs.themeId, hydrated]);

  const setPrefs = useCallback((patch: Partial<UserPrefs>) => {
    setState((s) => ({
      ...s,
      prefs: { ...s.prefs, ...patch },
    }));
  }, []);

  const completeOnboarding = useCallback((themeId: ThemeId, displayName?: string) => {
    setState((s) => ({
      ...s,
      prefs: {
        ...s.prefs,
        themeId,
        displayName: displayName?.trim() || s.prefs.displayName,
        onboardingComplete: true,
      },
    }));
  }, []);

  const addAssignment = useCallback((a: Assignment) => {
    setState((s) => ({
      ...s,
      assignments: [a, ...s.assignments],
    }));
  }, []);

  const updateAssignment = useCallback((id: string, patch: Partial<Assignment>) => {
    setState((s) => ({
      ...s,
      assignments: s.assignments.map((x) =>
        x.id === id ? { ...x, ...patch, updatedAt: new Date().toISOString() } : x,
      ),
    }));
  }, []);

  const removeAssignment = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      assignments: s.assignments.filter((x) => x.id !== id),
    }));
  }, []);

  const value = useMemo(
    () => ({
      state,
      setPrefs,
      completeOnboarding,
      addAssignment,
      updateAssignment,
      removeAssignment,
      hydrated,
    }),
    [
      state,
      setPrefs,
      completeOnboarding,
      addAssignment,
      updateAssignment,
      removeAssignment,
      hydrated,
    ],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider");
  return ctx;
}
