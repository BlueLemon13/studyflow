import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => (
    <button
      ref={ref}
      type={props.type ?? "button"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-45",
        variant === "primary" &&
          "bg-white/[0.08] text-white/95 hover:bg-white/[0.12] border border-white/[0.12]",
        variant === "ghost" && "bg-transparent hover:bg-white/[0.06] text-white/85",
        variant === "danger" &&
          "bg-rose-500/15 text-rose-100 hover:bg-rose-500/25 border border-rose-400/25",
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
