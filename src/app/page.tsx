"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAppState } from "@/context/app-state-context";

export default function HomePage() {
  const { state, hydrated } = useAppState();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    router.replace(state.prefs.onboardingComplete ? "/dashboard" : "/onboarding");
  }, [hydrated, router, state.prefs.onboardingComplete]);

  return (
    <div className="flex min-h-[40vh] items-center justify-center text-sm text-white/55">
      Loading your workspace…
    </div>
  );
}
