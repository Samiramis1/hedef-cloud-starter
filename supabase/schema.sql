-- HEDEF initial database schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  exam_track text not null default 'YKS' check (exam_track in ('YKS','LGS')),
  plan text not null default 'free' check (plan in ('free','premium')),
  created_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  exam_type text not null check (exam_type in ('TYT','AYT','YDT','LGS','Kişisel')),
  current_value numeric not null default 0 check (current_value >= 0),
  target_value numeric not null check (target_value > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  subject text,
  solution text,
  visibility text not null default 'private' check (visibility in ('private','public')),
  image_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  exam_type text not null check (exam_type in ('TYT','AYT','YDT','LGS')),
  total_net numeric not null check (total_net >= 0),
  exam_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  due_date date,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- Automatically create a profile at sign-up. Only allow known metadata fields.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, exam_track)
  values (
    new.id,
    nullif(new.raw_user_meta_data->>'full_name',''),
    case when new.raw_user_meta_data->>'exam_track' = 'LGS' then 'LGS' else 'YKS' end
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.questions enable row level security;
alter table public.exams enable row level security;
alter table public.study_tasks enable row level security;

create policy "profiles_select_own" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "profiles_update_own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "goals_own_all" on public.goals for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "questions_select_own_or_public" on public.questions for select to authenticated using (user_id = (select auth.uid()) or visibility = 'public');
create policy "questions_insert_own" on public.questions for insert to authenticated with check (user_id = (select auth.uid()));
create policy "questions_update_own" on public.questions for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "questions_delete_own" on public.questions for delete to authenticated using (user_id = (select auth.uid()));
create policy "exams_own_all" on public.exams for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "tasks_own_all" on public.study_tasks for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Private image bucket. Object names must start with the authenticated user's UUID.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('question-images','question-images',false,8388608,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false, file_size_limit=8388608, allowed_mime_types=array['image/jpeg','image/png','image/webp'];

create policy "question_images_read_own" on storage.objects for select to authenticated
using (bucket_id='question-images' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "question_images_insert_own" on storage.objects for insert to authenticated
with check (bucket_id='question-images' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "question_images_update_own" on storage.objects for update to authenticated
using (bucket_id='question-images' and (storage.foldername(name))[1]=(select auth.uid())::text)
with check (bucket_id='question-images' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "question_images_delete_own" on storage.objects for delete to authenticated
using (bucket_id='question-images' and (storage.foldername(name))[1]=(select auth.uid())::text);

-- Public question visibility is supported at row level. Images remain private in this MVP;
-- public image delivery should be implemented via a server-validated signed URL endpoint.
