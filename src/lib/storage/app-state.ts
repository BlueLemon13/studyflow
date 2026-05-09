"use client";

import { appStateSchema, type AppState, type Assignment } from "@/types/models";

const KEY = "studyflow:v1";

const defaultState: AppState = {
  version: 1,
  prefs: {
    onboardingComplete: false,
    themeId: "cozy_study",
    notificationPrefs: {
      deadlines: true,
      studyReminders: true,
      overdue: true,
      milestones: true,
      escalation: true,
    },
  },
  assignments: [],
};

function safeParse(raw: unknown): AppState {
  const parsed = appStateSchema.safeParse(raw);
  if (!parsed.success) return defaultState;
  return parsed.data;
}

export function loadState(): AppState {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultState;
    return safeParse(JSON.parse(raw));
  } catch {
    return defaultState;
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* quota or private mode */
  }
}

export function exportState(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function importState(json: string): AppState | null {
  try {
    return safeParse(JSON.parse(json));
  } catch {
    return null;
  }
}

export function sortAssignmentsByDue(assignments: Assignment[]): Assignment[] {
  return [...assignments].sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
  );
}
