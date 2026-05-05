"use client";

import Link from "next/link";
import { useNotes } from "@/lib/hooks/useNotes";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpiryBadge } from "./expiry-badge";
import { Button } from "@/components/ui/button";
import { Trash2, StickyNote } from "lucide-react";
import { cn } from "@/lib/utils";

export function NoteSidebar({ className }: { className?: string }) {
  const { notes, isLoading, deleteNote } = useNotes();
  const recent = notes.slice(0, 10);

  return (
    <aside className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-tight">Recent notes</h2>
        <Link
          href="/notes"
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          View all →
        </Link>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      )}

      {!isLoading && recent.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center">
          <StickyNote className="size-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No notes yet. Write one on the left.
          </p>
        </div>
      )}

      <ul className="space-y-1.5">
        {recent.map((n) => (
          <li key={n.id} className="group">
            <div className="flex items-start gap-1 rounded-lg border bg-card p-3 transition-colors hover:bg-accent/40">
              <Link href={`/notes/${n.id}`} className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{n.title || "Untitled"}</div>
                <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                  {n.content.replace(/[#*_`>\-]/g, "").trim() || "—"}
                </div>
                <div className="mt-2">
                  <ExpiryBadge expiresAt={n.expiresAt} />
                </div>
              </Link>
              <Button
                size="icon"
                variant="ghost"
                className="size-7 opacity-0 transition-opacity group-hover:opacity-100"
                onClick={() => deleteNote(n.id, { withUndo: true })}
                aria-label="Delete note"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
