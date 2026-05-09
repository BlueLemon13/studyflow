"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RequireOnboarding } from "@/components/require-onboarding";

const PRESETS = [
  { label: "Focus · 25", seconds: 25 * 60 },
  { label: "Deep · 50", seconds: 50 * 60 },
  { label: "Sprint · 15", seconds: 15 * 60 },
];

function FocusContent() {
  const [preset, setPreset] = useState(PRESETS[0]);
  const [remaining, setRemaining] = useState(PRESETS[0].seconds);
  const [running, setRunning] = useState(false);
  const tick = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    tick.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          try {
            const audio = new Audio(
              "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAAAAAA==",
            );
            void audio.play();
          } catch {
            /* ignore */
          }
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (tick.current) window.clearInterval(tick.current);
    };
  }, [running]);

  const label = useMemo(() => {
    const m = Math.floor(remaining / 60)
      .toString()
      .padStart(2, "0");
    const s = (remaining % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }, [remaining]);

  return (
    <div className="mx-auto max-w-xl space-y-8 animate-fade-in">
      <div className="text-center">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/45">Focus mode</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Distraction-free rhythm</h1>
        <p className="mt-2 text-sm text-white/55">
          Minimal chrome, gentle contrast — one timer, one session at a time.
        </p>
      </div>

      <Card className="space-y-8 py-10 text-center">
        <div className="flex flex-wrap justify-center gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setPreset(p);
                setRemaining(p.seconds);
                setRunning(false);
              }}
              className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                preset.label === p.label
                  ? "border-[color:var(--accent)]/40 bg-white/[0.08] text-white"
                  : "border-white/[0.08] bg-black/25 text-white/65 hover:bg-white/[0.05]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="relative mx-auto flex h-52 w-52 items-center justify-center rounded-full border border-white/[0.08] bg-black/30 shadow-[0_0_80px_-35px_rgba(255,255,255,0.35)]">
          <div className="pointer-events-none absolute inset-6 rounded-full border border-white/[0.05]" />
          <span className="font-mono text-4xl tracking-tight text-white/90">{label}</span>
        </div>

        <div className="flex justify-center gap-3">
          <Button
            type="button"
            onClick={() => setRunning((r) => !r)}
            disabled={remaining === 0}
          >
            {running ? (
              <>
                <Pause className="h-4 w-4" /> Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" /> Start
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setRunning(false);
              setRemaining(preset.seconds);
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default function FocusPage() {
  return (
    <RequireOnboarding>
      <FocusContent />
    </RequireOnboarding>
  );
}
