"use client";

import { useSession, signIn } from "next-auth/react";
import { NoteComposer } from "@/components/note-composer";
import { NoteSidebar } from "@/components/note-sidebar";
import { Button } from "@/components/ui/button";
import { GithubIcon } from "@/components/github-icon";
import { Clock, ShieldCheck, Sparkles } from "lucide-react";

export default function Home() {
  const { status } = useSession();

  if (status === "loading") {
    return <div className="p-10 text-sm text-muted-foreground">Loading…</div>;
  }

  if (status !== "authenticated") {
    return (
      <section className="mx-auto flex max-w-3xl flex-col items-center gap-8 px-4 py-20 text-center">
        <div className="rounded-full border bg-muted/40 px-3 py-1 text-xs text-muted-foreground">
          Notes, backed by your own GitHub Gists
        </div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Write notes. <span className="text-primary">They self-destruct.</span>
        </h1>
        <p className="max-w-xl text-muted-foreground">
          Gistnote stores every note as a secret GitHub Gist in your own account.
          No database, no lock-in — pick a lifetime (1 day to 1 month) and the note disappears automatically.
        </p>
        <Button size="lg" onClick={() => signIn("github")} className="gap-2">
          <GithubIcon className="size-4" /> Sign in with GitHub
        </Button>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Feature icon={<ShieldCheck className="size-4" />} title="Your data, your gists">
            Secret gists owned by you. Revoke access anytime.
          </Feature>
          <Feature icon={<Clock className="size-4" />} title="Auto-expiry">
            1 day · 7 days · 2 weeks · 1 month.
          </Feature>
          <Feature icon={<Sparkles className="size-4" />} title="Keyboard-first">
            ⌘K to search, ⌘+Enter to save.
          </Feature>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <h1 className="mb-4 text-2xl font-semibold tracking-tight">New note</h1>
        <NoteComposer />
      </div>
      <NoteSidebar />
    </section>
  );
}

function Feature({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border bg-card p-4 text-left">
      <div className="flex items-center gap-2 text-sm font-medium">
        <span className="text-primary">{icon}</span>
        {title}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{children}</p>
    </div>
  );
}
