export type TTL = "1d" | "7d" | "2w" | "1m";

export const TTL_OPTIONS: { value: TTL; label: string; ms: number }[] = [
  { value: "1d", label: "1 day", ms: 24 * 60 * 60 * 1000 },
  { value: "7d", label: "7 days", ms: 7 * 24 * 60 * 60 * 1000 },
  { value: "2w", label: "2 weeks", ms: 14 * 24 * 60 * 60 * 1000 },
  { value: "1m", label: "1 month", ms: 30 * 24 * 60 * 60 * 1000 },
];

export interface NoteMeta {
  title: string;
  ttl: TTL;
  createdAt: string; // ISO
  expiresAt: string; // ISO
  updatedAt?: string;
}

export interface Note extends NoteMeta {
  id: string; // gist id
  content: string;
}

export const NOTEAPP_TAG = "[noteapp]";
