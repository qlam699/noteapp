import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { deleteNote, getNote, updateNote, GistError } from "@/lib/gist";
import type { TTL } from "@/lib/types";

async function requireToken() {
  const session = await auth();
  return session?.accessToken;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = await requireToken();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    const note = await getNote(token, id);
    return NextResponse.json({ note });
  } catch (e) {
    const status = e instanceof GistError ? e.status : 500;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = await requireToken();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = (await req.json()) as { title?: string; content?: string; ttl?: TTL };
  try {
    const note = await updateNote(token, id, body);
    return NextResponse.json({ note });
  } catch (e) {
    const status = e instanceof GistError ? e.status : 500;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = await requireToken();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await deleteNote(token, id);
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    const status = e instanceof GistError ? e.status : 500;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }
}
