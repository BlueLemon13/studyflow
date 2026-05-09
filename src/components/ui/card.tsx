import { cn } from "@/lib/cn";
import type { HTMLAttributes } from "react";

export function Card({
  className,
  glow,
  ...props
}: HTMLAttributes<HTMLDivElement> & { glow?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl p-5 md:p-6",
        "bg-[color:var(--bg-elevated)]/85 backdrop-blur-xl border border-white/[0.08]",
        glow && "shadow-[0_0_80px_-40px_rgba(255,255,255,0.25)]",
        className,
      )}
      {...props}
    />
  );
}
