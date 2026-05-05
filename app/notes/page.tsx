"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSession, signIn } from "next-auth/react";
import { useNotes } from "@/lib/hooks/useNotes";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ExpiryBadge } from "@/components/expiry-badge";
import { Trash2, Plus, StickyNote } from "lucide-react";
import type { TTL } from "@/lib/types";
import { TTL_OPTIONS } from "@/lib/types";
import { useNow } from "@/lib/hooks/useNow";

type Filter = "all" | "soon" | TTL;

export default function NotesPage() {
  const { status } = useSession();
  const { notes, isLoading, deleteNote } = useNotes();
  const [filter, setFilter] = useState<Filter>("all");
  const now = useNow();

  const filtered = useMemo(() => {
    if (filter === "all") return notes;
    if (filter === "soon") {
      return notes.filter(
        (n) => new Date(n.expiresAt).getTime() - now < 72 * 3600_000
      );
    }
    return notes.filter((n) => n.ttl === filter);
  }, [notes, filter, now]);

  if (status === "unauthenticated") {
    return (
      <section className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="mb-4 text-muted-foreground">Sign in to see your notes.</p>
        <Button onClick={() => signIn("github")}>Sign in with GitHub</Button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your notes</h1>
          <p className="text-sm text-muted-foreground">
            {notes.length} total · stored as secret gists
          </p>
        </div>
        <Button asChild>
          <Link href="/" className="gap-2">
            <Plus className="size-4" /> New note
          </Link>
        </Button>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)} className="mb-6">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="soon">Expiring soon</TabsTrigger>
          {TTL_OPTIONS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <StickyNote className="size-6 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No notes in this view.</p>
          <Button asChild size="sm">
            <Link href="/">Create your first note</Link>
          </Button>
        </div>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((n) => (
          <li key={n.id} className="group">
            <div className="flex h-full flex-col rounded-xl border bg-card p-4 shadow-sm transition-colors hover:border-primary/40">
              <Link href={`/notes/${n.id}`} className="flex-1">
                <h3 className="line-clamp-1 font-semibold">{n.title || "Untitled"}</h3>
                <p className="mt-2 line-clamp-4 text-sm text-muted-foreground whitespace-pre-wrap">
                  {n.content.replace(/[#*_`>]/g, "").trim() || "—"}
                </p>
              </Link>
              <div className="mt-4 flex items-center justify-between">
                <ExpiryBadge expiresAt={n.expiresAt} />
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
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
