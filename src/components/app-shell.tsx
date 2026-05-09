"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Brain,
  Home,
  Settings,
  Sparkles,
  Timer,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useAppState } from "@/context/app-state-context";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/subjects", label: "Subjects", icon: BookOpen },
  { href: "/focus", label: "Focus", icon: Timer },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state } = useAppState();
  const showNav =
    state.prefs.onboardingComplete &&
    !pathname.startsWith("/onboarding") &&
    pathname !== "/";

  return (
    <div className="relative min-h-dvh text-white/90">
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          backgroundImage: `
            radial-gradient(1200px 600px at 20% -10%, color-mix(in oklab, var(--accent) 22%, transparent), transparent 55%),
            radial-gradient(900px 500px at 100% 0%, color-mix(in oklab, var(--accent-2) 18%, transparent), transparent 50%),
            linear-gradient(to bottom, var(--bg), var(--bg))
          `,
        }}
      />
      <div
        className="pointer-events-none fixed inset-0 -z-10 opacity-[var(--noise)]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E\")",
        }}
      />

      <header className="border-b border-white/[0.06] bg-black/20 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
          <Link href={state.prefs.onboardingComplete ? "/dashboard" : "/"} className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.06]">
              <Sparkles className="h-4 w-4 text-[color:var(--accent)]" />
            </span>
            <span className="text-sm font-semibold tracking-tight">StudyFlow</span>
          </Link>
          {showNav && (
            <Link
              href="/assignments/new"
              className="hidden items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.06] px-3 py-2 text-xs font-medium text-white/90 hover:bg-white/[0.09] sm:inline-flex"
            >
              <Brain className="h-4 w-4" />
              New assignment
            </Link>
          )}
        </div>
      </header>

      {showNav && (
        <nav className="sticky top-0 z-20 border-b border-white/[0.06] bg-black/30 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 py-2 md:px-6">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition",
                    active
                      ? "bg-white/[0.1] text-white"
                      : "text-white/55 hover:bg-white/[0.06] hover:text-white/85",
                  )}
                >
                  <Icon className="h-4 w-4 opacity-90" />
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/assignments/new"
              className="ml-auto flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-white/75 hover:bg-white/[0.06] sm:hidden"
            >
              <Brain className="h-4 w-4" />
              Add
            </Link>
          </div>
        </nav>
      )}

      <main className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-10">{children}</main>

      <footer className="border-t border-white/[0.06] py-8 text-center text-[11px] text-white/35">
        Planning-only AI · Your work stays yours
      </footer>
    </div>
  );
}
