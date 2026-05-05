"use client";

import useSWR from "swr";
import { useCallback } from "react";
import { toast } from "sonner";
import type { Note, TTL } from "@/lib/types";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Request failed");
  return res.json();
};

const NOTES_KEY = "/api/notes";

export function useNotes() {
  const { data, error, isLoading, mutate } = useSWR<{ notes: Note[] }>(NOTES_KEY, fetcher, {
    revalidateOnFocus: false,
  });

  const createNote = useCallback(
    async (input: { title: string; content: string; ttl: TTL }) => {
      const optimistic: Note = {
        id: `tmp-${Date.now()}`,
        title: input.title || "Untitled",
        content: input.content,
        ttl: input.ttl,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 86400000).toISOString(),
      };
      try {
        await mutate(
          async (curr) => {
            const res = await fetch(NOTES_KEY, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(input),
            });
            if (!res.ok) throw new Error((await res.json()).error || "Create failed");
            const { note } = (await res.json()) as { note: Note };
            return { notes: [note, ...(curr?.notes || []).filter((n) => !n.id.startsWith("tmp-"))] };
          },
          {
            optimisticData: (curr) => ({ notes: [optimistic, ...(curr?.notes || [])] }),
            rollbackOnError: true,
            revalidate: false,
          }
        );
        toast.success("Note saved");
      } catch (e) {
        toast.error((e as Error).message);
      }
    },
    [mutate]
  );

  const updateNote = useCallback(
    async (id: string, patch: { title?: string; content?: string; ttl?: TTL }) => {
      try {
        await mutate(
          async (curr) => {
            const res = await fetch(`${NOTES_KEY}/${id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(patch),
            });
            if (!res.ok) throw new Error((await res.json()).error || "Update failed");
            const { note } = (await res.json()) as { note: Note };
            return { notes: (curr?.notes || []).map((n) => (n.id === id ? note : n)) };
          },
          {
            optimisticData: (curr) => ({
              notes: (curr?.notes || []).map((n) =>
                n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
              ),
            }),
            rollbackOnError: true,
            revalidate: false,
          }
        );
      } catch (e) {
        toast.error((e as Error).message);
      }
    },
    [mutate]
  );

  const deleteNote = useCallback(
    (id: string, opts?: { withUndo?: boolean }) => {
      const current = data?.notes.find((n) => n.id === id);
      if (!current) return;

      let cancelled = false;
      // optimistic remove
      mutate(
        { notes: (data?.notes || []).filter((n) => n.id !== id) },
        { revalidate: false }
      );

      const commit = async () => {
        if (cancelled) return;
        try {
          const res = await fetch(`${NOTES_KEY}/${id}`, { method: "DELETE" });
          if (!res.ok && res.status !== 404) throw new Error("Delete failed");
          mutate();
        } catch (e) {
          toast.error((e as Error).message);
          mutate();
        }
      };

      if (opts?.withUndo) {
        const t = setTimeout(commit, 5000);
        toast("Note deleted", {
          action: {
            label: "Undo",
            onClick: () => {
              cancelled = true;
              clearTimeout(t);
              mutate(
                (curr) => ({
                  notes: [current, ...(curr?.notes || [])].sort((a, b) =>
                    (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt)
                  ),
                }),
                { revalidate: false }
              );
            },
          },
          duration: 5000,
        });
      } else {
        commit();
      }
    },
    [data, mutate]
  );

  return {
    notes: data?.notes || [],
    isLoading,
    error,
    mutate,
    createNote,
    updateNote,
    deleteNote,
  };
}

export function useNote(id: string | undefined) {
  const { data, error, isLoading, mutate } = useSWR<{ note: Note }>(
    id ? `/api/notes/${id}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );
  return { note: data?.note, error, isLoading, mutate };
}
