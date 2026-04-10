create extension if not exists pgcrypto;

create table if not exists public.mood_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_date date not null,
  image_url text not null,
  image_path text not null,
  mood text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists mood_entries_user_date_idx
on public.mood_entries (user_id, entry_date desc);

create index if not exists mood_entries_user_created_idx
on public.mood_entries (user_id, created_at desc);

alter table public.mood_entries enable row level security;

drop policy if exists "Users can view own mood entries" on public.mood_entries;
create policy "Users can view own mood entries"
on public.mood_entries
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert own mood entries" on public.mood_entries;
create policy "Users can insert own mood entries"
on public.mood_entries
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update own mood entries" on public.mood_entries;
create policy "Users can update own mood entries"
on public.mood_entries
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete own mood entries" on public.mood_entries;
create policy "Users can delete own mood entries"
on public.mood_entries
for delete
to authenticated
using (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('mood-entries', 'mood-entries', true)
on conflict (id) do nothing;

drop policy if exists "Authenticated users upload own mood entry images" on storage.objects;
create policy "Authenticated users upload own mood entry images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'mood-entries'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Authenticated users update own mood entry images" on storage.objects;
create policy "Authenticated users update own mood entry images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'mood-entries'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'mood-entries'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Authenticated users delete own mood entry images" on storage.objects;
create policy "Authenticated users delete own mood entry images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'mood-entries'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Public can read mood entry images" on storage.objects;
create policy "Public can read mood entry images"
on storage.objects
for select
to public
using (bucket_id = 'mood-entries');
