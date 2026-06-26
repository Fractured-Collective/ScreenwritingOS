# Marquee

**Stories, Staged.** — A screenplay development platform by Fractured Collective.

Phase 1: core data model, CRUD flows, and a power-user UI.

---

## Setup

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com) → New project. Note your project URL and anon key from **Settings → API**.

### 2. Run the migration

In the Supabase dashboard → **SQL Editor**, paste and run the contents of:

```
supabase/migrations/0001_initial.sql
```

This creates all tables, indexes, and RLS policies.

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in your Supabase URL and anon key:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up → create your first project → build your story.

---

## What's in Phase 1

| Area | What's built |
|---|---|
| Auth | Email + password sign-up / sign-in via Supabase Auth |
| Onboarding | First-run project creation flow |
| Dashboard | Project cards with character / scene / idea counts |
| Projects | Film, Limited Series, Series — with episode count + length |
| Characters | Sortable table, detail page with inline editing |
| Attributes | Per-character key-value facts (append-only, timestamped for Phase 3 conflict detection) |
| Relationships | Current relationships + multi-arc relationship history |
| Scenes | Table view + drag-and-drop Kanban (5 status columns) |
| Scene detail | Inline metadata editing, character assignment, synopsis + screenplay textarea with auto-save on blur |
| Ideas | Capture board grouped by category, with Move to Scene / Link to Character / Archive actions |
| RLS | Every table is locked to the owning user at the database layer |

---

## Phase roadmap

| Phase | What's next |
|---|---|
| 2 | Brain dump → AI parsing of raw text into character attributes |
| 3 | Conflict detection when character attributes change between scenes |
| 3 | Story bible export (draft / published state machine) |
| 4 | Timeline / storyboard view (chronological vs broadcast ordering) |
| 5 | Tasks, calendar, deadlines |

---

## Folder structure

```
app/                    Next.js App Router pages + Server Actions
components/ui/          shadcn/ui primitives (do not hand-edit)
components/marquee/     App-specific components
lib/constants.ts        Scene type + status color system
lib/types.ts            TypeScript types mirroring the DB schema
lib/supabase/           Supabase client helpers (browser, server, middleware)
supabase/migrations/    SQL migration files
```
