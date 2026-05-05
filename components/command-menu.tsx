"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Fuse from "fuse.js";
import { FileText, Plus } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useNotes } from "@/lib/hooks/useNotes";
import { formatDistanceToNow } from "date-fns";

// Tiny external store for open state
let openState = false;
const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((l) => l());
}
export const useCommandMenu = {
  open: () => {
    openState = true;
    emit();
  },
  close: () => {
    openState = false;
    emit();
  },
  toggle: () => {
    openState = !openState;
    emit();
  },
};

export function CommandMenu() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { notes } = useNotes();

  // subscribe
  useEffect(() => {
    const sync = () => setIsOpen(openState);
    listeners.add(sync);
    sync();
    return () => {
      listeners.delete(sync);
    };
  }, []);

  // keybindings
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "K" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        useCommandMenu.toggle();
        return;
      }
      if (!typing && e.key === "/") {
        e.preventDefault();
        useCommandMenu.open();
      }
      if (!typing && e.key === "n") {
        router.push("/");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const fuse = useMemo(
    () =>
      new Fuse(notes, {
        keys: ["title", "content"],
        threshold: 0.4,
        includeMatches: false,
      }),
    [notes]
  );

  const results = useMemo(() => {
    if (!query.trim()) return notes.slice(0, 8);
    return fuse.search(query).slice(0, 10).map((r) => r.item);
  }, [query, fuse, notes]);

  const onOpenChange = (o: boolean) => {
    if (o) useCommandMenu.open();
    else useCommandMenu.close();
  };

  return (
    <CommandDialog open={isOpen} onOpenChange={onOpenChange} title="Search notes" description="Find and open notes">
      <CommandInput placeholder="Search notes..." value={query} onValueChange={setQuery} />
      <CommandList>
        <CommandEmpty>No notes found.</CommandEmpty>
        <CommandGroup heading="Actions">
          <CommandItem
            onSelect={() => {
              useCommandMenu.close();
              router.push("/");
            }}
          >
            <Plus className="size-4" />
            <span>New note</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Notes">
          {results.map((n) => (
            <CommandItem
              key={n.id}
              value={`${n.id} ${n.title} ${n.content.slice(0, 100)}`}
              onSelect={() => {
                useCommandMenu.close();
                router.push(`/notes/${n.id}`);
              }}
            >
              <FileText className="size-4" />
              <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                <span className="truncate">{n.title || "Untitled"}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  expires {formatDistanceToNow(new Date(n.expiresAt), { addSuffix: true })}
                </span>
              </div>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
