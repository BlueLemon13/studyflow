"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { THEMES } from "@/lib/themes";
import type { ThemeId } from "@/types/models";
import { useAppState } from "@/context/app-state-context";

export default function OnboardingPage() {
  const router = useRouter();
  const { completeOnboarding, state, hydrated } = useAppState();

  useEffect(() => {
    if (!hydrated) return;
    if (state.prefs.onboardingComplete) router.replace("/dashboard");
  }, [hydrated, router, state.prefs.onboardingComplete]);
  const [themeId, setThemeId] = useState<ThemeId>(state.prefs.themeId ?? "cozy_study");
  const [name, setName] = useState(state.prefs.displayName ?? "");

  const preview = useMemo(() => THEMES.find((t) => t.id === themeId)!, [themeId]);

  return (
    <div className="mx-auto max-w-3xl space-y-8 animate-fade-in">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/45">Welcome</p>
        <h1 className="text-3xl font-semibold tracking-tight text-white/95 md:text-4xl">
          Build your calm, late-night command center
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-white/60">
          StudyFlow turns messy briefs into structured plans — steps, milestones, and sessions —
          without writing your work for you. Pick a vibe; change it anytime.
        </p>
      </div>

      <Card className="space-y-6">
        <div className="flex items-center gap-2 text-sm font-medium text-white/85">
          <Palette className="h-4 w-4 text-[color:var(--accent)]" />
          Choose your aesthetic
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setThemeId(t.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                themeId === t.id
                  ? "border-[color:var(--accent)]/40 bg-white/[0.08]"
                  : "border-white/[0.08] bg-black/20 hover:bg-white/[0.05]"
              }`}
            >
              <div className="text-sm font-semibold text-white/90">{t.label}</div>
              <div className="mt-1 text-xs text-white/50">{t.description}</div>
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-black/25 p-4">
          <div className="text-xs font-medium uppercase tracking-wide text-white/45">
            Preview
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div
              className={`h-10 flex-1 min-w-[120px] rounded-xl ${preview.surface} ${preview.glow}`}
            />
            <div className={`rounded-xl px-3 py-2 text-xs ${preview.accent}`}>Accent sample</div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-white/55" htmlFor="displayName">
            Display name (optional)
          </label>
          <Input
            id="displayName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Alex"
            maxLength={80}
          />
        </div>

        <Button
          className="w-full sm:w-auto"
          onClick={() => {
            completeOnboarding(themeId, name);
            router.replace("/dashboard");
          }}
        >
          Enter StudyFlow
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Card>
    </div>
  );
}
