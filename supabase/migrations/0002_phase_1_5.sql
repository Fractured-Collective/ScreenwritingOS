-- Phase 1.5: feedback capture + project codex

-- feedback table
create table feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  page_path text,
  category text check (category in ('bug', 'design', 'feature_idea', 'other')),
  content text not null,
  resolved boolean default false,
  created_at timestamptz default now()
);

alter table feedback enable row level security;

create policy "users can select own feedback"
  on feedback for select using (auth.uid() = user_id);
create policy "users can insert own feedback"
  on feedback for insert with check (auth.uid() = user_id);
create policy "users can update own feedback"
  on feedback for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users can delete own feedback"
  on feedback for delete using (auth.uid() = user_id);

-- codex columns on projects
alter table projects add column if not exists codex_content text default '';
alter table projects add column if not exists codex_updated_at timestamptz;
