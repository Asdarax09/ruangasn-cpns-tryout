-- RuangASN: profil pengguna dan foto avatar privat
-- Jalankan sekali melalui Supabase Dashboard > SQL Editor > New query.

create table if not exists public.ruangasn_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  username text not null,
  avatar_path text,
  updated_at timestamptz not null default now(),
  constraint ruangasn_profiles_username_format
    check (username ~ '^[a-z0-9_]{3,20}$')
);

create unique index if not exists ruangasn_profiles_username_lower_uidx
  on public.ruangasn_profiles (lower(username));

alter table public.ruangasn_profiles enable row level security;
grant select, insert, update, delete on public.ruangasn_profiles to authenticated;

-- Policies dibatasi ke pemilik akun. Jalankan ulang SQL ini aman karena
-- policy dengan nama yang sama dibersihkan dahulu.
drop policy if exists "RuangASN profiles read own" on public.ruangasn_profiles;
drop policy if exists "RuangASN profiles insert own" on public.ruangasn_profiles;
drop policy if exists "RuangASN profiles update own" on public.ruangasn_profiles;
drop policy if exists "RuangASN profiles delete own" on public.ruangasn_profiles;

create policy "RuangASN profiles read own"
  on public.ruangasn_profiles for select
  to authenticated
  using (auth.uid() = user_id);

create policy "RuangASN profiles insert own"
  on public.ruangasn_profiles for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "RuangASN profiles update own"
  on public.ruangasn_profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "RuangASN profiles delete own"
  on public.ruangasn_profiles for delete
  to authenticated
  using (auth.uid() = user_id);

-- Bucket privat untuk foto profil. File hanya dapat diakses oleh pemiliknya.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ruangasn-avatars',
  'ruangasn-avatars',
  false,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "RuangASN avatar read own" on storage.objects;
drop policy if exists "RuangASN avatar upload own" on storage.objects;
drop policy if exists "RuangASN avatar update own" on storage.objects;
drop policy if exists "RuangASN avatar delete own" on storage.objects;

create policy "RuangASN avatar read own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'ruangasn-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "RuangASN avatar upload own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'ruangasn-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "RuangASN avatar update own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'ruangasn-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'ruangasn-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "RuangASN avatar delete own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'ruangasn-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
