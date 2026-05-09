"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Bell, Palette, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { THEMES } from "@/lib/themes";
import type { ThemeId } from "@/types/models";
import { useAppState } from "@/context/app-state-context";

export default function SettingsPage() {
  const router = useRouter();
  const { state, setPrefs } = useAppState();

  useEffect(() => {
    if (!state.prefs.onboardingComplete) router.replace("/onboarding");
  }, [router, state.prefs.onboardingComplete]);

  async function enableNotifications() {
    if (!("Notification" in window)) return;
    await Notification.requestPermission();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 animate-fade-in">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/45">Settings</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Workspace</h1>
        <p className="mt-2 text-sm text-white/55">
          Tune visuals and reminders — everything stays on-device unless you connect AI keys on the
          server.
        </p>
      </div>

      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-white/85">
          <Palette className="h-4 w-4" />
          Theme
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setPrefs({ themeId: t.id as ThemeId })}
              className={`rounded-2xl border p-4 text-left transition ${
                state.prefs.themeId === t.id
                  ? "border-[color:var(--accent)]/40 bg-white/[0.08]"
                  : "border-white/[0.08] bg-black/20 hover:bg-white/[0.05]"
              }`}
            >
              <div className="text-sm font-semibold">{t.label}</div>
              <div className="mt-1 text-xs text-white/50">{t.description}</div>
            </button>
          ))}
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-white/85">
          <Bell className="h-4 w-4" />
          Smart reminders
        </div>
        <p className="text-xs text-white/45">
          Desktop notifications when permitted — paced to avoid spam.
        </p>
        <Button type="button" variant="ghost" onClick={() => void enableNotifications()}>
          Enable browser notifications
        </Button>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["deadlines", "Deadline nudges"],
              ["studyReminders", "Study session ideas"],
              ["overdue", "Overdue awareness"],
              ["milestones", "Checkpoint reminders"],
              ["escalation", "Gentle escalation after missed due"],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-black/25 px-3 py-2 text-sm"
            >
              <span className="text-white/75">{label}</span>
              <input
                type="checkbox"
                className="h-4 w-4 accent-[color:var(--accent)]"
                checked={state.prefs.notificationPrefs[key]}
                onChange={(e) =>
                  setPrefs({
                    notificationPrefs: {
                      ...state.prefs.notificationPrefs,
                      [key]: e.target.checked,
                    },
                  })
                }
              />
            </label>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-medium text-white/85">Reset onboarding</div>
          <p className="text-xs text-white/45">Walk through theme selection again.</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setPrefs({ onboardingComplete: false });
            router.push("/onboarding");
          }}
        >
          <RotateCcw className="h-4 w-4" />
          Replay intro
        </Button>
      </Card>
    </div>
  );
}
