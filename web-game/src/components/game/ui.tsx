import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type Variant = "primary" | "accent" | "ghost";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground hover:brightness-110",
  accent: "bg-accent text-accent-foreground hover:brightness-105",
  ghost: "bg-secondary text-secondary-foreground hover:bg-muted",
};

export function PixelButton({
  variant = "primary",
  className,
  children,
  hint,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; hint?: string }) {
  return (
    <button
      type="button"
      className={cn(
        "min-h-12 rounded-md border-2 border-ink px-4 py-2 font-display text-base font-bold shadow-pixel transition",
        "active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
        "focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
        "disabled:cursor-not-allowed disabled:opacity-40",
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {children}
      {hint ? <small className="block font-sans text-xs font-medium opacity-80">{hint}</small> : null}
    </button>
  );
}

export function Overlay({ children, label, dim = true }: { children: ReactNode; label: string; dim?: boolean }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className={cn(
        "absolute inset-0 z-30 grid place-items-center overflow-y-auto p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]",
        dim && "bg-ink/75 backdrop-blur-xs",
      )}
    >
      <div className="w-full max-w-lg rounded-lg border-2 border-ink bg-card p-5 text-center shadow-pixel sm:p-7">
        {children}
      </div>
    </div>
  );
}

export function PanelTitle({ eyebrow, children }: { eyebrow?: string; children: ReactNode }) {
  return (
    <>
      {eyebrow ? (
        <p className="font-display text-xs font-bold tracking-[0.18em] text-accent uppercase">{eyebrow}</p>
      ) : null}
      <h2 className="mt-1 font-display text-2xl leading-tight font-bold text-balance sm:text-3xl">{children}</h2>
    </>
  );
}
