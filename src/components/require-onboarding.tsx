"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAppState } from "@/context/app-state-context";

export function RequireOnboarding({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { state, hydrated } = useAppState();

  useEffect(() => {
    if (!hydrated) return;
    if (!state.prefs.onboardingComplete) router.replace("/onboarding");
  }, [hydrated, router, state.prefs.onboardingComplete]);

  if (!hydrated) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center text-sm text-white/55">
        Syncing preferences…
      </div>
    );
  }

  if (!state.prefs.onboardingComplete) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center text-sm text-white/55">
        Redirecting…
      </div>
    );
  }

  return children;
}
