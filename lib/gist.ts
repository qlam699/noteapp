import { NOTEAPP_TAG, Note, NoteMeta, TTL, TTL_OPTIONS } from "./types";

const GH = "https://api.github.com";

export class GistError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function headers(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  } as Record<string, string>;
}

async function gh(token: string, path: string, init?: RequestInit) {
  const res = await fetch(`${GH}${path}`, {
    ...init,
    headers: { ...headers(token), ...(init?.headers || {}) },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new GistError(res.status, `GitHub ${res.status}: ${await res.text()}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

function ttlMs(ttl: TTL) {
  return TTL_OPTIONS.find((t) => t.value === ttl)!.ms;
}

function buildDescription(meta: NoteMeta) {
  return `${NOTEAPP_TAG} ${meta.title || "Untitled"}`;
}

function parseMeta(raw: string | undefined, fallbackTitle: string): NoteMeta | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    if (!p.ttl || !p.expiresAt || !p.createdAt) return null;
    return {
      title: p.title || fallbackTitle,
      ttl: p.ttl,
      createdAt: p.createdAt,
      expiresAt: p.expiresAt,
      updatedAt: p.updatedAt,
    };
  } catch {
    return null;
  }
}

interface GistFile {
  filename: string;
  content?: string;
  truncated?: boolean;
  raw_url?: string;
}
interface GistResponse {
  id: string;
  description: string | null;
  files: Record<string, GistFile>;
  updated_at: string;
  created_at: string;
}

function isNoteappGist(g: GistResponse) {
  return (g.description || "").startsWith(NOTEAPP_TAG);
}

async function hydrateFile(token: string, g: GistResponse, name: string): Promise<string | undefined> {
  const f = g.files[name];
  if (!f) return undefined;
  if (f.content !== undefined && !f.truncated) return f.content;
  if (!f.raw_url) return undefined;
  const res = await fetch(f.raw_url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  if (!res.ok) return undefined;
  return res.text();
}

export async function listNotes(token: string): Promise<Note[]> {
  // page 1 only (100 gists) — good enough for this app
  const data: GistResponse[] = await gh(token, "/gists?per_page=100");
  const ours = data.filter(isNoteappGist);
  const now = Date.now();

  const notes = await Promise.all(
    ours.map(async (g): Promise<Note | null> => {
      const metaRaw = await hydrateFile(token, g, "meta.json");
      const meta = parseMeta(metaRaw, (g.description || "").replace(NOTEAPP_TAG, "").trim());
      if (!meta) return null;
      const content = (await hydrateFile(token, g, "note.md")) ?? "";
      return { id: g.id, content, ...meta };
    })
  );

  const valid = notes.filter((n): n is Note => !!n);

  // lazy-delete expired (cap 10/request)
  const expired = valid.filter((n) => new Date(n.expiresAt).getTime() < now).slice(0, 10);
  await Promise.allSettled(expired.map((n) => deleteNote(token, n.id)));
  const expiredIds = new Set(expired.map((n) => n.id));

  return valid
    .filter((n) => !expiredIds.has(n.id))
    .sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt));
}

export async function getNote(token: string, id: string): Promise<Note> {
  const g: GistResponse = await gh(token, `/gists/${id}`);
  if (!isNoteappGist(g)) throw new GistError(404, "Not a noteapp gist");
  const metaRaw = await hydrateFile(token, g, "meta.json");
  const meta = parseMeta(metaRaw, (g.description || "").replace(NOTEAPP_TAG, "").trim());
  if (!meta) throw new GistError(404, "Missing meta");
  const content = (await hydrateFile(token, g, "note.md")) ?? "";
  return { id: g.id, content, ...meta };
}

export async function createNote(
  token: string,
  input: { title: string; content: string; ttl: TTL }
): Promise<Note> {
  const now = new Date();
  const meta: NoteMeta = {
    title: input.title || "Untitled",
    ttl: input.ttl,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + ttlMs(input.ttl)).toISOString(),
    updatedAt: now.toISOString(),
  };
  const g: GistResponse = await gh(token, "/gists", {
    method: "POST",
    body: JSON.stringify({
      description: buildDescription(meta),
      public: false,
      files: {
        "note.md": { content: input.content || " " },
        "meta.json": { content: JSON.stringify(meta, null, 2) },
      },
    }),
  });
  return { id: g.id, content: input.content, ...meta };
}

export async function updateNote(
  token: string,
  id: string,
  patch: { title?: string; content?: string; ttl?: TTL }
): Promise<Note> {
  const current = await getNote(token, id);
  const now = new Date();
  const nextTtl = patch.ttl ?? current.ttl;
  const ttlChanged = patch.ttl && patch.ttl !== current.ttl;
  const meta: NoteMeta = {
    title: patch.title ?? current.title,
    ttl: nextTtl,
    createdAt: current.createdAt,
    expiresAt: ttlChanged
      ? new Date(now.getTime() + ttlMs(nextTtl)).toISOString()
      : current.expiresAt,
    updatedAt: now.toISOString(),
  };
  const body: Record<string, unknown> = {
    description: buildDescription(meta),
    files: {
      "meta.json": { content: JSON.stringify(meta, null, 2) },
    },
  };
  if (patch.content !== undefined) {
    (body.files as Record<string, { content: string }>)["note.md"] = {
      content: patch.content || " ",
    };
  }
  const g: GistResponse = await gh(token, `/gists/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  const content = patch.content ?? current.content;
  return { id: g.id, content, ...meta };
}

export async function deleteNote(token: string, id: string): Promise<void> {
  await gh(token, `/gists/${id}`, { method: "DELETE" });
}
