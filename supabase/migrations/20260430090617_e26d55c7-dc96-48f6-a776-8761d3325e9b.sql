-- PROFILES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);
create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Auto create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- SONGS
create table public.songs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text not null,
  audio_url text not null,
  cover_url text,
  duration_seconds integer,
  uploaded_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.songs enable row level security;

create policy "Songs are viewable by authenticated users"
  on public.songs for select to authenticated using (true);
create policy "Users can upload songs"
  on public.songs for insert to authenticated with check (auth.uid() = uploaded_by);
create policy "Users can update their own songs"
  on public.songs for update using (auth.uid() = uploaded_by);
create policy "Users can delete their own songs"
  on public.songs for delete using (auth.uid() = uploaded_by);

-- PLAYLISTS
create table public.playlists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.playlists enable row level security;

create policy "Users can view their own playlists"
  on public.playlists for select using (auth.uid() = user_id);
create policy "Users can create their own playlists"
  on public.playlists for insert with check (auth.uid() = user_id);
create policy "Users can update their own playlists"
  on public.playlists for update using (auth.uid() = user_id);
create policy "Users can delete their own playlists"
  on public.playlists for delete using (auth.uid() = user_id);

-- PLAYLIST SONGS
create table public.playlist_songs (
  id uuid primary key default gen_random_uuid(),
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  song_id uuid not null references public.songs(id) on delete cascade,
  position integer not null default 0,
  added_at timestamptz not null default now(),
  unique(playlist_id, song_id)
);
alter table public.playlist_songs enable row level security;

create policy "Users can view songs in their own playlists"
  on public.playlist_songs for select using (
    exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = auth.uid())
  );
create policy "Users can add songs to their own playlists"
  on public.playlist_songs for insert with check (
    exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = auth.uid())
  );
create policy "Users can remove songs from their own playlists"
  on public.playlist_songs for delete using (
    exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = auth.uid())
  );

-- STORAGE BUCKETS
insert into storage.buckets (id, name, public) values ('songs', 'songs', true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('covers', 'covers', true) on conflict do nothing;

-- Storage policies: songs bucket
create policy "Anyone can view songs"
  on storage.objects for select using (bucket_id = 'songs');
create policy "Authenticated users can upload songs"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'songs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users can delete their own song files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'songs' and (storage.foldername(name))[1] = auth.uid()::text);

-- Storage policies: covers bucket
create policy "Anyone can view covers"
  on storage.objects for select using (bucket_id = 'covers');
create policy "Authenticated users can upload covers"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users can delete their own cover files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);