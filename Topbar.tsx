import React from "react";
import { cn } from "@/lib/utils";

export function PageShell({
  title,
  description,
  children,
  right,
  className,
}: {
  title: string;
  description?: string;
  right?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("enter", className)}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="display text-3xl md:text-4xl leading-[1.06]">
            {title}
          </h1>
          {description ? (
            <p className="mt-2 text-sm md:text-base text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>

        {right ? (
          <div className="flex items-center gap-2 md:gap-3">{right}</div>
        ) : null}
      </div>

      <div className="mt-6">{children}</div>
    </div>
  );
}
