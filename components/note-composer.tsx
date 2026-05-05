"use client";

import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MarkdownEditor } from "./markdown-editor";
import { TtlSelector } from "./ttl-selector";
import { TTL } from "@/lib/types";
import { useNotes } from "@/lib/hooks/useNotes";
import { Save } from "lucide-react";

export function NoteComposer() {
  const { createNote } = useNotes();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState<TTL>("7d");
  const [submitting, setSubmitting] = useState(false);

  const submit = useCallback(async () => {
    if (submitting) return;
    if (!title.trim() && !content.trim()) return;
    setSubmitting(true);
    await createNote({ title: title.trim() || "Untitled", content, ttl });
    setTitle("");
    setContent("");
    setTtl("7d");
    setSubmitting(false);
  }, [title, content, ttl, createNote, submitting]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        submit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [submit]);

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="flex items-center gap-3 border-b p-4">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="border-0 bg-transparent px-0 text-lg font-semibold shadow-none focus-visible:ring-0"
        />
      </div>
      <div className="p-4">
        <MarkdownEditor value={content} onChange={setContent} height={360} preview="edit" />
      </div>
      <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">Auto-delete after</span>
          <TtlSelector value={ttl} onChange={setTtl} />
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-muted-foreground sm:inline">
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px]">⌘</kbd>
            <span className="mx-1">+</span>
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px]">Enter</kbd>
          </span>
          <Button onClick={submit} disabled={submitting} className="gap-2">
            <Save className="size-4" />
            Save note
          </Button>
        </div>
      </div>
    </div>
  );
}
