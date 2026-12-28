create table public.learner_progress (
 user_id uuid primary key references auth.users(id) on delete cascade,
 state jsonb not null,
 updated_at timestamptz default now()
);
alter table public.learner_progress enable row level security;
create policy own_progress on public.learner_progress for all to authenticated
 using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create table public.scenes (
 id integer primary key check (id >= 365),
 category text not null,
 level text not null,
 content jsonb not null,
 thumbnail text not null,
 audio_path text,
 published boolean default false
);
create index scene_filter on public.scenes(category,level,id);
create index scene_search on public.scenes using gin(to_tsvector('simple', content::text));
alter table public.scenes enable row level security;
create policy read_published on public.scenes for select using (published);
