"use client";

import { cn } from "@/lib/utils";
import { TTL, TTL_OPTIONS } from "@/lib/types";

export function TtlSelector({
  value,
  onChange,
  className,
}: {
  value: TTL;
  onChange: (v: TTL) => void;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Auto-delete after"
      className={cn(
        "inline-flex rounded-lg border bg-muted/40 p-0.5 text-sm",
        className
      )}
    >
      {TTL_OPTIONS.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              active
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
