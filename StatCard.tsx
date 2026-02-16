import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  className,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border/60 bg-gradient-to-br from-muted/60 to-background/40",
        "p-8 text-center",
        className,
      )}
    >
      <div className="mx-auto grid place-items-center size-14 rounded-2xl bg-background/60 border border-border/60 shadow-sm">
        {icon}
      </div>
      <div className="mt-4 display text-xl">{title}</div>
      {description ? (
        <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
          {description}
        </p>
      ) : null}
      {actionLabel && onAction ? (
        <div className="mt-5">
          <Button
            onClick={onAction}
            className="rounded-xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
