import { cn } from "@/lib/cn";
import type { HTMLAttributes } from "react";

export function Badge({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg border border-white/[0.1] bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-white/75",
        className,
      )}
      {...props}
    />
  );
}
