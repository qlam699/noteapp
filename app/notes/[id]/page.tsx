"use client";

import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useNote, useNotes } from "@/lib/hooks/useNotes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { MarkdownEditor } from "@/components/markdown-editor";
import { TtlSelector } from "@/components/ttl-selector";
import { ExpiryBadge } from "@/components/expiry-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, Check, Eye, Loader2, Pencil, Trash2 } from "lucide-react";
import type { TTL } from "@/lib/types";

export default function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { note, isLoading } = useNote(id);
  const { updateNote, deleteNote } = useNotes();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState<TTL>("7d");
  const [preview, setPreview] = useState<"edit" | "preview">("edit");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const didHydrate = useRef(false);
  const saveTimer = useRef<number | null>(null);

  // hydrate from server
  useEffect(() => {
    if (note && !didHydrate.current) {
      setTitle(note.title);
      setContent(note.content);
      setTtl(note.ttl);
      didHydrate.current = true;
    }
  }, [note]);

  const patch = useMemo(
    () => ({ title, content, ttl }),
    [title, content, ttl]
  );

  const scheduleSave = useCallback(
    (next: { title?: string; content?: string; ttl?: TTL }) => {
      if (!didHydrate.current) return;
      setSaveState("saving");
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(async () => {
        await updateNote(id, next);
        setSaveState("saved");
      }, 800);
    },
    [id, updateNote]
  );

  useEffect(() => {
    if (!didHydrate.current) return;
    scheduleSave(patch);
  }, [patch, scheduleSave]);

  useEffect(() => {
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, []);

  if (isLoading || !note) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-8">
        <Skeleton className="mb-4 h-8 w-64" />
        <Skeleton className="h-[420px] w-full rounded-xl" />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" asChild className="gap-2 text-muted-foreground">
          <Link href="/notes">
            <ArrowLeft className="size-4" /> All notes
          </Link>
        </Button>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {saveState === "saving" && (
            <>
              <Loader2 className="size-3 animate-spin" /> Saving…
            </>
          )}
          {saveState === "saved" && (
            <>
              <Check className="size-3 text-primary" /> Saved
            </>
          )}
          <ExpiryBadge expiresAt={note.expiresAt} />
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex items-center gap-2 border-b p-4">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="border-0 bg-transparent px-0 text-xl font-semibold shadow-none focus-visible:ring-0"
          />
          <Button
            size="icon"
            variant="ghost"
            aria-label={preview === "edit" ? "Preview" : "Edit"}
            onClick={() => setPreview(preview === "edit" ? "preview" : "edit")}
          >
            {preview === "edit" ? <Eye className="size-4" /> : <Pencil className="size-4" />}
          </Button>
        </div>

        <div className="p-4">
          <MarkdownEditor value={content} onChange={setContent} height={460} preview={preview} />
        </div>

        <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">Auto-delete after</span>
            <TtlSelector value={ttl} onChange={setTtl} />
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="gap-2 text-destructive hover:text-destructive">
                <Trash2 className="size-4" /> Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this note?</AlertDialogTitle>
                <AlertDialogDescription>
                  The underlying GitHub Gist will be deleted. This cannot be undone after 5 seconds.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    deleteNote(id, { withUndo: true });
                    router.push("/notes");
                  }}
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </section>
  );
}
