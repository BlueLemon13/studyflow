import type { ThemeId } from "@/types/models";

export type ThemeTokens = {
  id: ThemeId;
  label: string;
  description: string;
  /** CSS variables applied on document root */
  vars: Record<string, string>;
  /** Tailwind-friendly classes for surfaces */
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  accentMuted: string;
  glow: string;
};

export const THEMES: ThemeTokens[] = [
  {
    id: "cozy_study",
    label: "Cozy study",
    description: "Warm lamp light, soft gradients, calm focus.",
    vars: {
      "--bg": "#0c0a12",
      "--bg-elevated": "#14111f",
      "--accent": "#c4a574",
      "--accent-2": "#8b7355",
      "--grid": "rgba(196, 165, 116, 0.06)",
      "--noise": "0.03",
    },
    surface: "bg-[color:var(--bg-elevated)]/85 backdrop-blur-xl border border-white/[0.06]",
    surfaceMuted: "bg-black/25 border border-white/[0.05]",
    border: "border-white/[0.08]",
    text: "text-[color:var(--accent)]",
    textMuted: "text-white/55",
    accent: "text-[color:var(--accent)]",
    accentMuted: "text-[color:var(--accent-2)]",
    glow: "shadow-[0_0_80px_-20px_rgba(196,165,116,0.35)]",
  },
  {
    id: "dark_academia",
    label: "Dark academia",
    description: "Library tones, parchment ink, scholarly calm.",
    vars: {
      "--bg": "#0b0f0d",
      "--bg-elevated": "#121a16",
      "--accent": "#d4c4a8",
      "--accent-2": "#7d9b84",
      "--grid": "rgba(212, 196, 168, 0.05)",
      "--noise": "0.025",
    },
    surface: "bg-[color:var(--bg-elevated)]/90 backdrop-blur-xl border border-white/[0.07]",
    surfaceMuted: "bg-black/30 border border-white/[0.05]",
    border: "border-white/[0.08]",
    text: "text-[color:var(--accent)]",
    textMuted: "text-white/55",
    accent: "text-[color:var(--accent-2)]",
    accentMuted: "text-white/45",
    glow: "shadow-[0_0_70px_-24px_rgba(125,155,132,0.45)]",
  },
  {
    id: "neon_future",
    label: "Neon futuristic",
    description: "Late-night synth clarity — subtle, not loud.",
    vars: {
      "--bg": "#070812",
      "--bg-elevated": "#0d1024",
      "--accent": "#7cf8ff",
      "--accent-2": "#a78bfa",
      "--grid": "rgba(124, 248, 255, 0.06)",
      "--noise": "0.035",
    },
    surface: "bg-[color:var(--bg-elevated)]/88 backdrop-blur-xl border border-cyan-400/15",
    surfaceMuted: "bg-black/35 border border-cyan-400/10",
    border: "border-cyan-400/15",
    text: "text-cyan-100",
    textMuted: "text-white/55",
    accent: "text-cyan-300",
    accentMuted: "text-violet-300/80",
    glow: "shadow-[0_0_90px_-25px_rgba(124,248,255,0.45)]",
  },
  {
    id: "minimal_clean",
    label: "Minimal clean",
    description: "Crisp neutrals, maximum readability.",
    vars: {
      "--bg": "#0a0a0c",
      "--bg-elevated": "#121216",
      "--accent": "#e8e8ee",
      "--accent-2": "#9b9bb3",
      "--grid": "rgba(255, 255, 255, 0.04)",
      "--noise": "0.02",
    },
    surface: "bg-[color:var(--bg-elevated)]/92 backdrop-blur-xl border border-white/[0.08]",
    surfaceMuted: "bg-black/25 border border-white/[0.06]",
    border: "border-white/[0.08]",
    text: "text-white/92",
    textMuted: "text-white/55",
    accent: "text-white",
    accentMuted: "text-white/45",
    glow: "shadow-[0_0_60px_-30px_rgba(255,255,255,0.25)]",
  },
  {
    id: "soft_aesthetic",
    label: "Soft aesthetic",
    description: "Pastel glow, gentle contrast, calming rhythm.",
    vars: {
      "--bg": "#0f0c14",
      "--bg-elevated": "#181324",
      "--accent": "#f0abfc",
      "--accent-2": "#93c5fd",
      "--grid": "rgba(240, 171, 252, 0.06)",
      "--noise": "0.03",
    },
    surface: "bg-[color:var(--bg-elevated)]/88 backdrop-blur-xl border border-fuchsia-400/12",
    surfaceMuted: "bg-black/28 border border-white/[0.05]",
    border: "border-fuchsia-400/12",
    text: "text-fuchsia-100/95",
    textMuted: "text-white/55",
    accent: "text-fuchsia-300",
    accentMuted: "text-sky-300/85",
    glow: "shadow-[0_0_85px_-28px_rgba(240,171,252,0.4)]",
  },
  {
    id: "personalized_warm",
    label: "Personalized · warm",
    description: "Rose-gold undertones — pick what feels like you.",
    vars: {
      "--bg": "#100c10",
      "--bg-elevated": "#1a1218",
      "--accent": "#f6c89f",
      "--accent-2": "#e07a8c",
      "--grid": "rgba(246, 200, 159, 0.06)",
      "--noise": "0.03",
    },
    surface: "bg-[color:var(--bg-elevated)]/88 backdrop-blur-xl border border-rose-300/12",
    surfaceMuted: "bg-black/30 border border-white/[0.05]",
    border: "border-rose-300/12",
    text: "text-rose-50/95",
    textMuted: "text-white/55",
    accent: "text-amber-200",
    accentMuted: "text-rose-300/80",
    glow: "shadow-[0_0_80px_-26px_rgba(224,122,140,0.45)]",
  },
  {
    id: "personalized_cool",
    label: "Personalized · cool",
    description: "Ice-blue undertones — calm and composed.",
    vars: {
      "--bg": "#070c12",
      "--bg-elevated": "#0e1622",
      "--accent": "#a5d8ff",
      "--accent-2": "#7aa2f7",
      "--grid": "rgba(165, 216, 255, 0.06)",
      "--noise": "0.03",
    },
    surface: "bg-[color:var(--bg-elevated)]/90 backdrop-blur-xl border border-sky-400/14",
    surfaceMuted: "bg-black/32 border border-white/[0.05]",
    border: "border-sky-400/14",
    text: "text-sky-50/95",
    textMuted: "text-white/55",
    accent: "text-sky-300",
    accentMuted: "text-indigo-300/85",
    glow: "shadow-[0_0_85px_-28px_rgba(122,162,247,0.45)]",
  },
];

export function getTheme(id: ThemeId): ThemeTokens {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}
