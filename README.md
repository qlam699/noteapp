# Gistnote

A minimal note-taking webapp built with **Next.js App Router**, **Tailwind**, **shadcn/ui** (blue), **SWR**, **@uiw/react-md-editor**, and **fuse.js**.
Notes are stored as **secret GitHub Gists** in the signed-in user's account — no database.

## Features

- GitHub OAuth sign-in (NextAuth v5, `gist` scope)
- CRUD over Gists, one gist per note (`[noteapp]` description prefix + `meta.json` + `note.md`)
- Auto-delete after **1 day / 7 days / 2 weeks / 1 month** — lazy cleanup on each list fetch
- Markdown editor with live preview toggle
- Three pages:
  - `/` — editor (center) + recent notes (right sidebar)
  - `/notes` — card grid with filter tabs (All / Expiring soon / by TTL)
  - `/notes/[id]` — detail with 800 ms debounced autosave, TTL changer, delete with 5 s undo
- `⌘K` global command menu with **fuse.js** fuzzy search
- Keyboard shortcuts: `⌘K` search · `/` search · `n` new · `⌘+Enter` save
- Dark mode, optimistic updates, toast feedback

## Setup

1. Create a GitHub OAuth app at <https://github.com/settings/developers>
   - Homepage: `http://localhost:3000`
   - Callback: `http://localhost:3000/api/auth/callback/github`
2. Copy `.env.example` → `.env.local` and fill in:
   ```
   GITHUB_ID=...
   GITHUB_SECRET=...
   AUTH_SECRET=...      # generate with: npx auth secret
   NEXTAUTH_URL=http://localhost:3000
   ```
3. Install + run:
   ```bash
   npm install
   npm run dev
   ```

## Scheduled cleanup

Deletion runs **lazily** on `GET /api/notes` using the caller's own token (capped at 10 deletions per request).
The scheduled endpoint `app/api/cron/cleanup/route.ts` and workflow `.github/workflows/cleanup.yml`
are **disabled** until a multi-user token store is added — the scheduler can't delete gists without each user's token.
