-- ============================================================
-- Integrations table  (stores per-user Notion OAuth tokens)
-- ============================================================
create table if not exists public.integrations (
  id           uuid        primary key default gen_random_uuid(),
  user_id      uuid        not null references auth.users(id) on delete cascade,
  provider     text        not null default 'notion',
  access_token text        not null,
  workspace_id text,
  database_id  text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (user_id, provider)
);

create index if not exists integrations_user_id_idx on public.integrations(user_id);

-- Add updated_at column if upgrading an existing table.
alter table public.integrations add column if not exists updated_at timestamptz not null default now();

alter table public.integrations enable row level security;

-- Creators can read/write their own integration row.
drop policy if exists "integrations owner select" on public.integrations;
create policy "integrations owner select"
on public.integrations for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "integrations owner insert" on public.integrations;
create policy "integrations owner insert"
on public.integrations for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "integrations owner update" on public.integrations;
create policy "integrations owner update"
on public.integrations for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "integrations owner delete" on public.integrations;
create policy "integrations owner delete"
on public.integrations for delete to authenticated
using (auth.uid() = user_id);

-- NOTE: The service-role key used by the submit API bypasses ALL RLS
-- automatically, so no extra policy is needed for public form submissions.

-- ============================================================
-- Forms table
create table if not exists public.forms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  database_id text,
  form_config jsonb not null default '{}'::jsonb,
  is_published boolean not null default false,
  slug text unique,
  created_at timestamptz not null default now()
);

-- Backfill columns for existing tables.
alter table public.forms add column if not exists database_id text;
alter table public.forms add column if not exists form_config jsonb not null default '{}'::jsonb;

-- Grants: allow public reads/writes at the Postgres privilege level.
-- (RLS policies still apply; these grants just ensure permissions exist.)
grant select on public.forms to anon, authenticated;

-- Submissions table
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references public.forms(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now(),
  unique (form_id, email)
);

grant insert on public.submissions to anon, authenticated;

-- Helpful indexes
create index if not exists forms_user_id_idx on public.forms(user_id);
create index if not exists forms_slug_idx on public.forms(slug);
create index if not exists submissions_form_id_idx on public.submissions(form_id);

-- RLS
alter table public.forms enable row level security;
alter table public.submissions enable row level security;

-- Forms: owners can manage their own forms.
drop policy if exists "forms owner select" on public.forms;
create policy "forms owner select"
on public.forms for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "forms owner insert" on public.forms;
create policy "forms owner insert"
on public.forms for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "forms owner update" on public.forms;
create policy "forms owner update"
on public.forms for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Forms: public can read published forms by slug.
drop policy if exists "forms public select published" on public.forms;
create policy "forms public select published"
on public.forms for select
to anon, authenticated
using (is_published = true);

-- Submissions: anyone can insert (public waitlist page).
drop policy if exists "submissions public insert" on public.submissions;
create policy "submissions public insert"
on public.submissions for insert
to anon, authenticated
with check (true);

-- Submissions: form owner can read their submissions.
drop policy if exists "submissions owner select" on public.submissions;
create policy "submissions owner select"
on public.submissions for select
to authenticated
using (
  exists (
    select 1
    from public.forms f
    where f.id = form_id and f.user_id = auth.uid()
  )
);

