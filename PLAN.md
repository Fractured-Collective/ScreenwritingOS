# Marquee — Phase 1 Plan
### A ScreenwritingOS product by Fractured Collective

---

## Architecture Decisions

### Stack
- **Next.js 15** (App Router, TypeScript strict mode)
- **Supabase** — Postgres + Auth + RLS. All DB access goes through server-side Supabase clients; the service role key never touches the browser.
- **Tailwind CSS + shadcn/ui** — components live in `components/ui/` (shadcn primitives, never hand-edited) and `components/marquee/` (app components).
- **next-themes** — dark mode via `class` strategy on `<html>`. Dark mode is the default.
- **@dnd-kit/core + @dnd-kit/sortable** — drag-and-drop for kanban and scene reordering.

### Multi-tenancy
Every table roots back to `user_id` through `projects`. RLS enforces ownership at the DB layer — no middleware-only trust. All policies are `using` + `with check` pairs.

### Server vs Client components
- Route `page.tsx` files are server components. They fetch via the Supabase server client and pass typed props down.
- Interactive pieces (modals, drag-and-drop, inline editing) are client components with `"use client"`.
- Mutations go through Next.js Server Actions in `app/actions/` — typed, colocated, no separate API routes needed in Phase 1.

### Auto-save
Scene `screenplay_text` and `synopsis` auto-save on blur via a debounced Server Action. No WebSockets in Phase 1.

### Onboarding flow
- `/signup` → on success → `/onboarding` (full-page "Create your first project" form)
- `/onboarding` submit → creates project → redirects to `/projects/[newId]`
- `/login` → on success → if zero projects → `/onboarding`, else → `/` (dashboard)
- `/` (dashboard) → if no session → `/login`

---

## Design System — Marquee Brand

**Product name:** Marquee  
**Vibe:** Vintage cinema. Moody, old Hollywood. A darkened movie palace — velvet curtains, brass railings, a lit marquee at night.  
**shadcn base:** `stone` (warm neutrals over slate's cool tones).  
**Default mode:** Dark.

### Brand color tokens (CSS variables in `globals.css`, extended in `tailwind.config.ts`)

| Token | Hex | Use |
|---|---|---|
| `--marquee-oxblood` | `#6B1F2A` | Headers, logo, hero accents |
| `--marquee-crimson` | `#A8243A` | Primary CTAs, active states, `final` status badge |
| `--marquee-gold` | `#C9A961` | Accents, `drafting` badge, hover states, dividers |
| `--marquee-gold-bright` | `#E5C77A` | Highlights (use sparingly) |
| `--marquee-charcoal` | `#1A1614` | Dark mode background |
| `--marquee-cream` | `#F4EDE0` | Light mode background; dark mode text |
| `--marquee-ink` | `#2B2420` | Primary text on light backgrounds |

### Typography
- **Headings:** Playfair Display (Google Fonts) — serif display, old Hollywood feel
- **Body:** Inter (Google Fonts) — clean modern sans for readability
- **Screenplay text:** Courier Prime (Google Fonts) → falls back to `monospace` — standard screenplay convention

### Logo / wordmark
Typographic only: "Marquee" rendered in Playfair Display, `--marquee-oxblood`, with a 1px `--marquee-gold` underline. No SVG needed in Phase 1.

### Sidebar header
```
Marquee          ← Playfair Display, oxblood
STORIES, STAGED. ← small caps, marquee-gold, tracking-widest
```

### Scene type color system (`lib/constants.ts`)
| Type | Color | Rationale |
|---|---|---|
| `present` | `stone-400` | Warm neutral — the default, unobtrusive |
| `flashback` | `amber-600` | Sepia/amber — warmth, past |
| `flashforward` | `violet-400` | Dusty violet — future, slightly ethereal |
| `dream` | `rose-400` | Soft rose — surreal, soft |

### Status badge color system (`lib/constants.ts`)
| Status | Color |
|---|---|
| `idea` | `stone-500` |
| `outlined` | `blue-400` (dusty) |
| `drafting` | `--marquee-gold` |
| `written` | `emerald-600` (sage) |
| `final` | `--marquee-crimson` |

---

## File Structure

```
ScreenwritingOS/
├── app/
│   ├── layout.tsx                    # Root layout: ThemeProvider, fonts
│   ├── globals.css                   # Marquee CSS variables + base styles
│   ├── page.tsx                      # Dashboard (/) — redirects to /login if no session
│   ├── login/
│   │   └── page.tsx
│   ├── signup/
│   │   └── page.tsx
│   ├── onboarding/
│   │   └── page.tsx                  # "Create your first project" full-page form
│   ├── projects/
│   │   └── [id]/
│   │       ├── layout.tsx            # Project shell: sidebar + header
│   │       ├── page.tsx              # Overview (metadata + counts)
│   │       ├── characters/
│   │       │   ├── page.tsx          # Characters list (sortable table)
│   │       │   └── [charId]/
│   │       │       └── page.tsx      # Character detail
│   │       ├── scenes/
│   │       │   ├── page.tsx          # Scenes list — table + kanban toggle
│   │       │   └── [sceneId]/
│   │       │       └── page.tsx      # Scene detail
│   │       └── ideas/
│   │           └── page.tsx          # Ideas board
│   └── actions/
│       ├── projects.ts
│       ├── characters.ts
│       ├── attributes.ts
│       ├── relationships.ts          # character_relationships + relationship_history
│       ├── scenes.ts                 # includes updateSceneStatus + reorderScenes
│       ├── scene-characters.ts
│       └── ideas.ts
│
├── components/
│   ├── ui/                           # shadcn primitives — do not hand-edit
│   └── marquee/
│       ├── providers.tsx             # ThemeProvider wrapper
│       ├── nav/
│       │   ├── sidebar.tsx           # "Marquee" wordmark + project nav links
│       │   └── project-header.tsx    # Project name + type pill
│       ├── dashboard/
│       │   ├── project-card.tsx
│       │   └── new-project-modal.tsx
│       ├── onboarding/
│       │   └── create-first-project-form.tsx
│       ├── characters/
│       │   ├── characters-table.tsx
│       │   ├── new-character-modal.tsx
│       │   ├── character-detail-header.tsx
│       │   ├── attributes-section.tsx
│       │   ├── relationships-section.tsx   # shows current + arcs
│       │   └── character-scenes-section.tsx
│       ├── scenes/
│       │   ├── scenes-table.tsx
│       │   ├── scenes-kanban.tsx
│       │   ├── kanban-column.tsx
│       │   ├── kanban-card.tsx
│       │   ├── new-scene-modal.tsx
│       │   └── scene-detail-header.tsx
│       └── ideas/
│           ├── ideas-board.tsx
│           ├── idea-card.tsx
│           └── new-idea-form.tsx
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts                 # createBrowserClient()
│   │   ├── server.ts                 # createServerClient() — reads cookies
│   │   └── middleware.ts             # refreshSession helper
│   ├── constants.ts                  # Scene type colors, status colors, enums
│   └── types.ts                      # TypeScript types mirroring DB schema
│
├── supabase/
│   └── migrations/
│       └── 0001_initial.sql
│
├── middleware.ts                      # Supabase session refresh on every request
├── tailwind.config.ts
├── .env.local.example
├── README.md
└── PLAN.md
```

---

## Migration SQL

```sql
-- supabase/migrations/0001_initial.sql

create extension if not exists "pgcrypto";

-- ============================================================
-- PROJECTS
-- ============================================================
create table projects (
  id                     uuid primary key default gen_random_uuid(),
  user_id                uuid not null references auth.users(id) on delete cascade,
  name                   text not null,
  type                   text not null check (type in ('film', 'limited_series', 'series')),
  num_episodes           integer,
  episode_length_minutes integer,
  logline                text,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

create index projects_user_id_idx on projects(user_id);

alter table projects enable row level security;

create policy "users can select own projects"
  on projects for select using (auth.uid() = user_id);
create policy "users can insert own projects"
  on projects for insert with check (auth.uid() = user_id);
create policy "users can update own projects"
  on projects for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users can delete own projects"
  on projects for delete using (auth.uid() = user_id);

-- ============================================================
-- CHARACTERS
-- ============================================================
create table characters (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references projects(id) on delete cascade,
  name        text not null,
  role        text not null check (role in ('protagonist', 'antagonist', 'supporting', 'minor')),
  description text,
  status      text not null default 'draft' check (status in ('draft', 'in_progress', 'published')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index characters_project_id_idx on characters(project_id);

alter table characters enable row level security;

create policy "users can select own characters"
  on characters for select
  using (exists (
    select 1 from projects p where p.id = characters.project_id and p.user_id = auth.uid()
  ));
create policy "users can insert own characters"
  on characters for insert
  with check (exists (
    select 1 from projects p where p.id = characters.project_id and p.user_id = auth.uid()
  ));
create policy "users can update own characters"
  on characters for update
  using (exists (
    select 1 from projects p where p.id = characters.project_id and p.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from projects p where p.id = characters.project_id and p.user_id = auth.uid()
  ));
create policy "users can delete own characters"
  on characters for delete
  using (exists (
    select 1 from projects p where p.id = characters.project_id and p.user_id = auth.uid()
  ));

-- ============================================================
-- CHARACTER ATTRIBUTES
-- ============================================================
create table character_attributes (
  id              uuid primary key default gen_random_uuid(),
  character_id    uuid not null references characters(id) on delete cascade,
  attribute_key   text not null,
  attribute_value text not null,
  source          text not null default 'manual' check (source in ('manual', 'brain_dump')),
  notes           text,
  created_at      timestamptz not null default now()
  -- no updated_at: each edit is a new row — this is intentional.
  -- Phase 3 conflict detection diffs attribute values across time using created_at.
);

create index character_attributes_character_id_idx on character_attributes(character_id);

alter table character_attributes enable row level security;

create policy "users can select own character_attributes"
  on character_attributes for select
  using (exists (
    select 1 from characters c
    join projects p on p.id = c.project_id
    where c.id = character_attributes.character_id and p.user_id = auth.uid()
  ));
create policy "users can insert own character_attributes"
  on character_attributes for insert
  with check (exists (
    select 1 from characters c
    join projects p on p.id = c.project_id
    where c.id = character_attributes.character_id and p.user_id = auth.uid()
  ));
create policy "users can update own character_attributes"
  on character_attributes for update
  using (exists (
    select 1 from characters c
    join projects p on p.id = c.project_id
    where c.id = character_attributes.character_id and p.user_id = auth.uid()
  ));
create policy "users can delete own character_attributes"
  on character_attributes for delete
  using (exists (
    select 1 from characters c
    join projects p on p.id = c.project_id
    where c.id = character_attributes.character_id and p.user_id = auth.uid()
  ));

-- ============================================================
-- CHARACTER RELATIONSHIPS
-- Current/primary relationship between two characters.
-- One row per direction (A→B and B→A are separate rows).
-- This table answers "what is their relationship RIGHT NOW."
-- Historical arcs live in relationship_history below.
-- ============================================================
create table character_relationships (
  id                   uuid primary key default gen_random_uuid(),
  character_id         uuid not null references characters(id) on delete cascade,
  related_character_id uuid not null references characters(id) on delete cascade,
  relationship_type    text not null check (relationship_type in (
    'parent', 'child', 'sibling', 'spouse', 'partner',
    'friend', 'enemy', 'colleague', 'other'
  )),
  notes                text,
  constraint no_self_relationship check (character_id != related_character_id)
);

create index character_relationships_character_id_idx on character_relationships(character_id);
create index character_relationships_related_id_idx on character_relationships(related_character_id);

alter table character_relationships enable row level security;

create policy "users can select own character_relationships"
  on character_relationships for select
  using (exists (
    select 1 from characters c
    join projects p on p.id = c.project_id
    where c.id = character_relationships.character_id and p.user_id = auth.uid()
  ));
create policy "users can insert own character_relationships"
  on character_relationships for insert
  with check (exists (
    select 1 from characters c
    join projects p on p.id = c.project_id
    where c.id = character_relationships.character_id and p.user_id = auth.uid()
  ));
create policy "users can update own character_relationships"
  on character_relationships for update
  using (exists (
    select 1 from characters c
    join projects p on p.id = c.project_id
    where c.id = character_relationships.character_id and p.user_id = auth.uid()
  ));
create policy "users can delete own character_relationships"
  on character_relationships for delete
  using (exists (
    select 1 from characters c
    join projects p on p.id = c.project_id
    where c.id = character_relationships.character_id and p.user_id = auth.uid()
  ));

-- ============================================================
-- RELATIONSHIP HISTORY
-- Tracks multiple overlapping or sequential relationship arcs
-- between the same pair of characters.
-- Example: friends → romantic partners → exes are three rows
-- on the same (character_id, related_character_id) pair,
-- each scoped to a range of scenes.
-- Phase 4 timeline view will render these as arc bands.
-- ============================================================
create table relationship_history (
  id                   uuid primary key default gen_random_uuid(),
  character_id         uuid not null references characters(id) on delete cascade,
  related_character_id uuid not null references characters(id) on delete cascade,
  relationship_type    text not null check (relationship_type in (
    'parent', 'child', 'sibling', 'spouse', 'partner',
    'friend', 'enemy', 'colleague', 'other'
  )),
  arc_label            text,           -- e.g. "friendship arc", "dating arc", "feud"
  start_scene_id       uuid references scenes(id) on delete set null,
  end_scene_id         uuid references scenes(id) on delete set null,
  notes                text,
  created_at           timestamptz not null default now(),
  constraint rh_no_self check (character_id != related_character_id)
);

create index relationship_history_character_id_idx on relationship_history(character_id);
create index relationship_history_related_id_idx on relationship_history(related_character_id);

alter table relationship_history enable row level security;

create policy "users can select own relationship_history"
  on relationship_history for select
  using (exists (
    select 1 from characters c
    join projects p on p.id = c.project_id
    where c.id = relationship_history.character_id and p.user_id = auth.uid()
  ));
create policy "users can insert own relationship_history"
  on relationship_history for insert
  with check (exists (
    select 1 from characters c
    join projects p on p.id = c.project_id
    where c.id = relationship_history.character_id and p.user_id = auth.uid()
  ));
create policy "users can update own relationship_history"
  on relationship_history for update
  using (exists (
    select 1 from characters c
    join projects p on p.id = c.project_id
    where c.id = relationship_history.character_id and p.user_id = auth.uid()
  ));
create policy "users can delete own relationship_history"
  on relationship_history for delete
  using (exists (
    select 1 from characters c
    join projects p on p.id = c.project_id
    where c.id = relationship_history.character_id and p.user_id = auth.uid()
  ));

-- ============================================================
-- SCENES
-- scene_number: user-visible label ("12", "12A", "A12")
-- scene_sort_order: app-managed integer for list ordering
-- kanban_order: app-managed integer for position within a
--   status column — independent of scene_sort_order
-- ============================================================
create table scenes (
  id                  uuid primary key default gen_random_uuid(),
  project_id          uuid not null references projects(id) on delete cascade,
  scene_number        varchar,
  scene_sort_order    integer,
  kanban_order        integer,
  title               text not null,
  synopsis            text,
  screenplay_text     text,
  status              text not null default 'idea'
    check (status in ('idea', 'outlined', 'drafting', 'written', 'final')),
  scene_type          text not null default 'present'
    check (scene_type in ('present', 'flashback', 'flashforward', 'dream')),
  episode_number      integer,
  chronological_order integer,    -- Phase 4: timeline view
  broadcast_order     integer,    -- Phase 4: broadcast ordering
  estimated_minutes   numeric(5,1),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index scenes_project_id_idx on scenes(project_id);
create index scenes_status_idx on scenes(status);
create index scenes_sort_order_idx on scenes(project_id, scene_sort_order);
create index scenes_kanban_idx on scenes(project_id, status, kanban_order);

alter table scenes enable row level security;

create policy "users can select own scenes"
  on scenes for select
  using (exists (
    select 1 from projects p where p.id = scenes.project_id and p.user_id = auth.uid()
  ));
create policy "users can insert own scenes"
  on scenes for insert
  with check (exists (
    select 1 from projects p where p.id = scenes.project_id and p.user_id = auth.uid()
  ));
create policy "users can update own scenes"
  on scenes for update
  using (exists (
    select 1 from projects p where p.id = scenes.project_id and p.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from projects p where p.id = scenes.project_id and p.user_id = auth.uid()
  ));
create policy "users can delete own scenes"
  on scenes for delete
  using (exists (
    select 1 from projects p where p.id = scenes.project_id and p.user_id = auth.uid()
  ));

-- ============================================================
-- SCENE CHARACTERS (join table)
-- ============================================================
create table scene_characters (
  scene_id     uuid not null references scenes(id) on delete cascade,
  character_id uuid not null references characters(id) on delete cascade,
  primary key (scene_id, character_id)
);

create index scene_characters_scene_id_idx on scene_characters(scene_id);
create index scene_characters_character_id_idx on scene_characters(character_id);

alter table scene_characters enable row level security;

create policy "users can select own scene_characters"
  on scene_characters for select
  using (exists (
    select 1 from scenes s
    join projects p on p.id = s.project_id
    where s.id = scene_characters.scene_id and p.user_id = auth.uid()
  ));
create policy "users can insert own scene_characters"
  on scene_characters for insert
  with check (exists (
    select 1 from scenes s
    join projects p on p.id = s.project_id
    where s.id = scene_characters.scene_id and p.user_id = auth.uid()
  ));
create policy "users can delete own scene_characters"
  on scene_characters for delete
  using (exists (
    select 1 from scenes s
    join projects p on p.id = s.project_id
    where s.id = scene_characters.scene_id and p.user_id = auth.uid()
  ));

-- ============================================================
-- IDEAS
-- ============================================================
create table ideas (
  id                  uuid primary key default gen_random_uuid(),
  project_id          uuid not null references projects(id) on delete cascade,
  content             text not null,
  category            text not null default 'other'
    check (category in ('scene', 'character', 'world', 'dialogue', 'other')),
  status              text not null default 'open'
    check (status in ('open', 'moved', 'archived')),
  linked_scene_id     uuid references scenes(id) on delete set null,
  linked_character_id uuid references characters(id) on delete set null,
  created_at          timestamptz not null default now()
);

create index ideas_project_id_idx on ideas(project_id);
create index ideas_status_idx on ideas(status);

alter table ideas enable row level security;

create policy "users can select own ideas"
  on ideas for select
  using (exists (
    select 1 from projects p where p.id = ideas.project_id and p.user_id = auth.uid()
  ));
create policy "users can insert own ideas"
  on ideas for insert
  with check (exists (
    select 1 from projects p where p.id = ideas.project_id and p.user_id = auth.uid()
  ));
create policy "users can update own ideas"
  on ideas for update
  using (exists (
    select 1 from projects p where p.id = ideas.project_id and p.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from projects p where p.id = ideas.project_id and p.user_id = auth.uid()
  ));
create policy "users can delete own ideas"
  on ideas for delete
  using (exists (
    select 1 from projects p where p.id = ideas.project_id and p.user_id = auth.uid()
  ));

-- ============================================================
-- updated_at trigger
-- ============================================================
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger projects_updated_at
  before update on projects
  for each row execute function update_updated_at();

create trigger characters_updated_at
  before update on characters
  for each row execute function update_updated_at();

create trigger scenes_updated_at
  before update on scenes
  for each row execute function update_updated_at();
```

---

## Decisions Log (all resolved)

| # | Decision | Resolution |
|---|---|---|
| 1 | `scene_number` type | `varchar` — user-visible label. Separate `scene_sort_order integer` for app-managed ordering. |
| 2 | Kanban intra-column ordering | Added `kanban_order integer` to scenes. Updated independently from status when cards are reordered within a column. |
| 3 | Relationship directionality + arcs | `character_relationships` = current/primary (one row per direction). New `relationship_history` table tracks multiple overlapping or sequential arcs (friendship → dating → exes) scoped to scene ranges. |
| 4 | `estimated_minutes` precision | `numeric(5,1)` — supports half-minute values like `2.5`. |
| 5 | Design system | Product name: **Marquee**. Stone base. Custom oxblood/crimson/gold palette. Playfair Display + Inter + Courier Prime. Dark mode default. Scene type and status badge colors defined above. |
| 6 | Post-signup flow | `/signup` → `/onboarding` → creates first project → `/projects/[id]`. Login with 0 projects → `/onboarding`. |

---

## What is NOT built in Phase 1 (schema supports it)

- AI brain-dump parsing — `source: 'brain_dump'` exists on `character_attributes`; parsing endpoint is Phase 2.
- Conflict detection — `character_attributes` is intentionally append-only (no `updated_at`) so Phase 3 can diff values across time.
- Bible export — `status: 'published'` exists on `characters`; export machinery is Phase 3.
- Timeline/storyboard — `chronological_order`, `broadcast_order`, `start_scene_id`/`end_scene_id` on `relationship_history` all exist; UI is Phase 4.
- Relationship arc visualization — list view only in Phase 1.
- Tasks, deadlines — Phase 5.
- Mood boards / image uploads.
- Final Draft .fdx export.
