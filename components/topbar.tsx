"use client";

import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";
import { Search, NotebookPen, LogOut } from "lucide-react";
import { GithubIcon } from "./github-icon";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCommandMenu } from "@/components/command-menu";

export function Topbar() {
  const { data: session, status } = useSession();
  const openCmd = () => useCommandMenu.open();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <NotebookPen className="size-5 text-primary" />
          <span className="tracking-tight">Gistnote</span>
        </Link>
        <nav className="ml-4 hidden gap-1 text-sm sm:flex">
          <Link href="/" className="rounded-md px-2 py-1 text-muted-foreground hover:text-foreground">
            Home
          </Link>
          <Link
            href="/notes"
            className="rounded-md px-2 py-1 text-muted-foreground hover:text-foreground"
          >
            Notes
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {status === "authenticated" && (
            <Button
              variant="outline"
              size="sm"
              className="hidden gap-2 text-muted-foreground sm:inline-flex"
              onClick={() => openCmd()}
            >
              <Search className="size-4" />
              <span>Search</span>
              <kbd className="ml-4 rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                ⌘K
              </kbd>
            </Button>
          )}
          <ThemeToggle />
          {status === "loading" ? null : status === "authenticated" && session?.user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar className="size-8">
                    <AvatarImage src={session.user.image ?? undefined} />
                    <AvatarFallback>
                      {session.user.name?.[0]?.toUpperCase() ?? "U"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate">
                  {session.user.name || session.user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut()}>
                  <LogOut className="size-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button size="sm" onClick={() => signIn("github")} className="gap-2">
              <GithubIcon className="size-4" /> Sign in
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
