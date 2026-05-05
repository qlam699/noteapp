import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { createNote, listNotes, GistError } from "@/lib/gist";
import type { TTL } from "@/lib/types";

export async function GET() {
  const session = await auth();
  const token = session?.accessToken;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const notes = await listNotes(token);
    return NextResponse.json({ notes });
  } catch (e) {
    const status = e instanceof GistError ? e.status : 500;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  const token = session?.accessToken;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json()) as { title?: string; content?: string; ttl?: TTL };
  if (!body.ttl) return NextResponse.json({ error: "ttl required" }, { status: 400 });
  try {
    const note = await createNote(token, {
      title: body.title || "Untitled",
      content: body.content || "",
      ttl: body.ttl,
    });
    return NextResponse.json({ note }, { status: 201 });
  } catch (e) {
    const status = e instanceof GistError ? e.status : 500;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }
}
