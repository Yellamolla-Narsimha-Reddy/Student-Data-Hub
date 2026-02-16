import React from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  tone = "primary",
  icon,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: "primary" | "accent" | "neutral" | "danger";
  icon?: React.ReactNode;
}) {
  const toneClasses =
    tone === "primary"
      ? "from-primary/14 to-primary/5"
      : tone === "accent"
        ? "from-accent/14 to-accent/6"
        : tone === "danger"
          ? "from-destructive/14 to-destructive/6"
          : "from-muted/70 to-background/40";

  const ring =
    tone === "primary"
      ? "ring-primary/12"
      : tone === "accent"
        ? "ring-accent/12"
        : tone === "danger"
          ? "ring-destructive/12"
          : "ring-foreground/5";

  return (
    <div
      className={cn(
        "card-lift rounded-3xl border border-border/60 p-5 sm:p-6",
        "bg-gradient-to-br",
        toneClasses,
        "relative overflow-hidden",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {label}
          </div>
          <div className="mt-2 display text-2xl md:text-3xl leading-none">
            {value}
          </div>
          {hint ? (
            <div className="mt-2 text-xs text-muted-foreground">{hint}</div>
          ) : null}
        </div>
        {icon ? (
          <div
            className={cn(
              "shrink-0 rounded-2xl border border-border/60 bg-background/50 p-3",
              "shadow-sm ring-8",
              ring,
            )}
          >
            {icon}
          </div>
        ) : null}
      </div>

      <div className="pointer-events-none absolute -right-8 -bottom-10 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />
    </div>
  );
}
