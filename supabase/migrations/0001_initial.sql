-- Marquee — Phase 1 schema
-- Run in the Supabase SQL editor or via the CLI.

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
  using (exists (select 1 from projects p where p.id = characters.project_id and p.user_id = auth.uid()));
create policy "users can insert own characters"
  on characters for insert
  with check (exists (select 1 from projects p where p.id = characters.project_id and p.user_id = auth.uid()));
create policy "users can update own characters"
  on characters for update
  using (exists (select 1 from projects p where p.id = characters.project_id and p.user_id = auth.uid()))
  with check (exists (select 1 from projects p where p.id = characters.project_id and p.user_id = auth.uid()));
create policy "users can delete own characters"
  on characters for delete
  using (exists (select 1 from projects p where p.id = characters.project_id and p.user_id = auth.uid()));

-- ============================================================
-- CHARACTER ATTRIBUTES
-- Intentionally append-only (no updated_at).
-- Phase 3 conflict detection diffs values across created_at.
-- ============================================================
create table character_attributes (
  id              uuid primary key default gen_random_uuid(),
  character_id    uuid not null references characters(id) on delete cascade,
  attribute_key   text not null,
  attribute_value text not null,
  source          text not null default 'manual' check (source in ('manual', 'brain_dump')),
  notes           text,
  created_at      timestamptz not null default now()
);

create index character_attributes_character_id_idx on character_attributes(character_id);

alter table character_attributes enable row level security;

create policy "users can select own character_attributes"
  on character_attributes for select
  using (exists (
    select 1 from characters c join projects p on p.id = c.project_id
    where c.id = character_attributes.character_id and p.user_id = auth.uid()
  ));
create policy "users can insert own character_attributes"
  on character_attributes for insert
  with check (exists (
    select 1 from characters c join projects p on p.id = c.project_id
    where c.id = character_attributes.character_id and p.user_id = auth.uid()
  ));
create policy "users can update own character_attributes"
  on character_attributes for update
  using (exists (
    select 1 from characters c join projects p on p.id = c.project_id
    where c.id = character_attributes.character_id and p.user_id = auth.uid()
  ));
create policy "users can delete own character_attributes"
  on character_attributes for delete
  using (exists (
    select 1 from characters c join projects p on p.id = c.project_id
    where c.id = character_attributes.character_id and p.user_id = auth.uid()
  ));

-- ============================================================
-- CHARACTER RELATIONSHIPS
-- Current / primary relationship. One row per direction.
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
create index character_relationships_related_id_idx   on character_relationships(related_character_id);

alter table character_relationships enable row level security;

create policy "users can select own character_relationships"
  on character_relationships for select
  using (exists (
    select 1 from characters c join projects p on p.id = c.project_id
    where c.id = character_relationships.character_id and p.user_id = auth.uid()
  ));
create policy "users can insert own character_relationships"
  on character_relationships for insert
  with check (exists (
    select 1 from characters c join projects p on p.id = c.project_id
    where c.id = character_relationships.character_id and p.user_id = auth.uid()
  ));
create policy "users can update own character_relationships"
  on character_relationships for update
  using (exists (
    select 1 from characters c join projects p on p.id = c.project_id
    where c.id = character_relationships.character_id and p.user_id = auth.uid()
  ));
create policy "users can delete own character_relationships"
  on character_relationships for delete
  using (exists (
    select 1 from characters c join projects p on p.id = c.project_id
    where c.id = character_relationships.character_id and p.user_id = auth.uid()
  ));

-- ============================================================
-- SCENES
-- scene_number: user-visible label ("12", "12A", "A12")
-- scene_sort_order: app-managed integer for list sort
-- kanban_order: app-managed integer for within-column order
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
  chronological_order integer,
  broadcast_order     integer,
  estimated_minutes   numeric(5,1),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index scenes_project_id_idx  on scenes(project_id);
create index scenes_status_idx      on scenes(status);
create index scenes_sort_order_idx  on scenes(project_id, scene_sort_order);
create index scenes_kanban_idx      on scenes(project_id, status, kanban_order);

alter table scenes enable row level security;

create policy "users can select own scenes"
  on scenes for select
  using (exists (select 1 from projects p where p.id = scenes.project_id and p.user_id = auth.uid()));
create policy "users can insert own scenes"
  on scenes for insert
  with check (exists (select 1 from projects p where p.id = scenes.project_id and p.user_id = auth.uid()));
create policy "users can update own scenes"
  on scenes for update
  using (exists (select 1 from projects p where p.id = scenes.project_id and p.user_id = auth.uid()))
  with check (exists (select 1 from projects p where p.id = scenes.project_id and p.user_id = auth.uid()));
create policy "users can delete own scenes"
  on scenes for delete
  using (exists (select 1 from projects p where p.id = scenes.project_id and p.user_id = auth.uid()));

-- ============================================================
-- RELATIONSHIP HISTORY
-- Multiple arcs per character pair, scoped to scene ranges.
-- Phase 4 timeline will render these as arc bands.
-- ============================================================
create table relationship_history (
  id                   uuid primary key default gen_random_uuid(),
  character_id         uuid not null references characters(id) on delete cascade,
  related_character_id uuid not null references characters(id) on delete cascade,
  relationship_type    text not null check (relationship_type in (
    'parent', 'child', 'sibling', 'spouse', 'partner',
    'friend', 'enemy', 'colleague', 'other'
  )),
  arc_label            text,
  start_scene_id       uuid references scenes(id) on delete set null,
  end_scene_id         uuid references scenes(id) on delete set null,
  notes                text,
  created_at           timestamptz not null default now(),
  constraint rh_no_self check (character_id != related_character_id)
);

create index relationship_history_character_id_idx on relationship_history(character_id);
create index relationship_history_related_id_idx   on relationship_history(related_character_id);

alter table relationship_history enable row level security;

create policy "users can select own relationship_history"
  on relationship_history for select
  using (exists (
    select 1 from characters c join projects p on p.id = c.project_id
    where c.id = relationship_history.character_id and p.user_id = auth.uid()
  ));
create policy "users can insert own relationship_history"
  on relationship_history for insert
  with check (exists (
    select 1 from characters c join projects p on p.id = c.project_id
    where c.id = relationship_history.character_id and p.user_id = auth.uid()
  ));
create policy "users can update own relationship_history"
  on relationship_history for update
  using (exists (
    select 1 from characters c join projects p on p.id = c.project_id
    where c.id = relationship_history.character_id and p.user_id = auth.uid()
  ));
create policy "users can delete own relationship_history"
  on relationship_history for delete
  using (exists (
    select 1 from characters c join projects p on p.id = c.project_id
    where c.id = relationship_history.character_id and p.user_id = auth.uid()
  ));

-- ============================================================
-- SCENE CHARACTERS (join table)
-- ============================================================
create table scene_characters (
  scene_id     uuid not null references scenes(id) on delete cascade,
  character_id uuid not null references characters(id) on delete cascade,
  primary key (scene_id, character_id)
);

create index scene_characters_scene_id_idx     on scene_characters(scene_id);
create index scene_characters_character_id_idx on scene_characters(character_id);

alter table scene_characters enable row level security;

create policy "users can select own scene_characters"
  on scene_characters for select
  using (exists (
    select 1 from scenes s join projects p on p.id = s.project_id
    where s.id = scene_characters.scene_id and p.user_id = auth.uid()
  ));
create policy "users can insert own scene_characters"
  on scene_characters for insert
  with check (exists (
    select 1 from scenes s join projects p on p.id = s.project_id
    where s.id = scene_characters.scene_id and p.user_id = auth.uid()
  ));
create policy "users can delete own scene_characters"
  on scene_characters for delete
  using (exists (
    select 1 from scenes s join projects p on p.id = s.project_id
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
create index ideas_status_idx     on ideas(status);

alter table ideas enable row level security;

create policy "users can select own ideas"
  on ideas for select
  using (exists (select 1 from projects p where p.id = ideas.project_id and p.user_id = auth.uid()));
create policy "users can insert own ideas"
  on ideas for insert
  with check (exists (select 1 from projects p where p.id = ideas.project_id and p.user_id = auth.uid()));
create policy "users can update own ideas"
  on ideas for update
  using (exists (select 1 from projects p where p.id = ideas.project_id and p.user_id = auth.uid()))
  with check (exists (select 1 from projects p where p.id = ideas.project_id and p.user_id = auth.uid()));
create policy "users can delete own ideas"
  on ideas for delete
  using (exists (select 1 from projects p where p.id = ideas.project_id and p.user_id = auth.uid()));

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

create trigger projects_updated_at   before update on projects   for each row execute function update_updated_at();
create trigger characters_updated_at before update on characters for each row execute function update_updated_at();
create trigger scenes_updated_at     before update on scenes     for each row execute function update_updated_at();
