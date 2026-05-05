"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDistanceToNowStrict } from "date-fns";
import { Clock } from "lucide-react";
import { useNow } from "@/lib/hooks/useNow";

export function ExpiryBadge({ expiresAt, className }: { expiresAt: string; className?: string }) {
  const now = useNow();
  const target = new Date(expiresAt).getTime();
  const ms = now ? target - now : target - Date.parse(expiresAt); // fallback at SSR
  const hours = ms / 3_600_000;

  const tone =
    ms <= 0
      ? "expired"
      : hours < 24
      ? "urgent"
      : hours < 72
      ? "soon"
      : "ok";

  const label =
    !now
      ? ""
      : ms <= 0
      ? "expired"
      : `expires ${formatDistanceToNowStrict(new Date(expiresAt), { addSuffix: true })}`;

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1 font-normal",
        tone === "ok" && "text-muted-foreground",
        tone === "soon" && "border-amber-500/40 text-amber-600 dark:text-amber-400",
        tone === "urgent" && "border-red-500/40 text-red-600 dark:text-red-400",
        tone === "expired" && "border-red-500/60 bg-red-500/10 text-red-600 dark:text-red-400",
        className
      )}
    >
      <Clock className="size-3" />
      {label}
    </Badge>
  );
}
