-- =============================================================================
-- Portfolio Backend Setup for Supabase (Postgres + Storage + RLS + Seed Data)
-- Run this entire file once in: Supabase Dashboard -> SQL Editor -> New Query
-- It is safe to re-run (idempotent).
--
-- After signing in once with GitHub at /admin/login (or finding your user UUID
-- in Authentication -> Users), add yourself as admin with:
--
--   INSERT INTO public.admins (user_id, note)
--   VALUES ('YOUR-AUTH-USER-UUID-HERE', 'Owner')
--   ON CONFLICT (user_id) DO NOTHING;
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Helper trigger for updated_at (SECURITY INVOKER — safe default)
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. Tables
-- -----------------------------------------------------------------------------

-- Admin allowlist (only users listed here can modify data or Storage files)
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  note text,
  created_at timestamptz not null default now()
);

-- Singleton profile table (id is always 1)
create table if not exists public.profile (
  id smallint primary key default 1 check (id = 1),
  name text not null check (char_length(btrim(name)) > 0 and char_length(name) <= 120),
  role text not null check (char_length(btrim(role)) > 0 and char_length(role) <= 200),
  about text not null check (char_length(btrim(about)) > 0 and char_length(about) <= 3000),
  phone text,
  email text,
  github_url text,
  linkedin_url text,
  hero_image_url text,
  hero_image_path text,
  hero_image_alt text,
  about_image_url text,
  about_image_path text,
  about_image_alt text,
  updated_at timestamptz not null default now()
);

-- Skills
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) > 0 and char_length(name) <= 100),
  category text not null check (char_length(btrim(category)) > 0 and char_length(category) <= 80),
  icon_key text not null default 'code',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(btrim(slug)) > 0 and char_length(slug) <= 100),
  name text not null check (char_length(btrim(name)) > 0 and char_length(name) <= 120),
  description text not null check (char_length(btrim(description)) > 0 and char_length(description) <= 2500),
  tags text[] not null default '{}',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Project images (first image by display_order = cover; remaining = gallery)
create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  url text not null,
  storage_path text not null,
  alt text not null check (char_length(btrim(alt)) > 0 and char_length(alt) <= 200),
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Courses & certifications
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(btrim(slug)) > 0 and char_length(slug) <= 100),
  name text not null check (char_length(btrim(name)) > 0 and char_length(name) <= 160),
  provider text not null check (char_length(btrim(provider)) > 0 and char_length(provider) <= 120),
  certificate_url text,
  image_url text,
  image_path text,
  image_alt text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Experience
create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  role text not null check (char_length(btrim(role)) > 0 and char_length(role) <= 160),
  company text not null check (char_length(btrim(company)) > 0 and char_length(company) <= 160),
  period text not null check (char_length(btrim(period)) > 0 and char_length(period) <= 80),
  image_url text,
  image_path text,
  image_alt text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Education
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  degree text not null check (char_length(btrim(degree)) > 0 and char_length(degree) <= 160),
  institution text not null check (char_length(btrim(institution)) > 0 and char_length(institution) <= 160),
  period text not null check (char_length(btrim(period)) > 0 and char_length(period) <= 80),
  cgpa text not null check (char_length(btrim(cgpa)) > 0 and char_length(cgpa) <= 30),
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Activities
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) > 0 and char_length(name) <= 160),
  detail text not null check (char_length(btrim(detail)) > 0 and char_length(detail) <= 120),
  image_url text,
  image_path text,
  image_alt text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. Indexes
-- -----------------------------------------------------------------------------
create index if not exists idx_skills_order on public.skills (display_order, created_at);
create index if not exists idx_projects_order on public.projects (display_order, created_at);
create index if not exists idx_project_images_project_order on public.project_images (project_id, display_order, created_at);
create index if not exists idx_courses_order on public.courses (display_order, created_at);
create index if not exists idx_experience_order on public.experience (display_order, created_at);
create index if not exists idx_education_order on public.education (display_order, created_at);
create index if not exists idx_activities_order on public.activities (display_order, created_at);

-- -----------------------------------------------------------------------------
-- 4. updated_at Triggers
-- -----------------------------------------------------------------------------
drop trigger if exists trg_profile_updated_at on public.profile;
create trigger trg_profile_updated_at before update on public.profile
  for each row execute function public.set_updated_at();

drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at before update on public.skills
  for each row execute function public.set_updated_at();

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists trg_courses_updated_at on public.courses;
create trigger trg_courses_updated_at before update on public.courses
  for each row execute function public.set_updated_at();

drop trigger if exists trg_experience_updated_at on public.experience;
create trigger trg_experience_updated_at before update on public.experience
  for each row execute function public.set_updated_at();

drop trigger if exists trg_education_updated_at on public.education;
create trigger trg_education_updated_at before update on public.education
  for each row execute function public.set_updated_at();

drop trigger if exists trg_activities_updated_at on public.activities;
create trigger trg_activities_updated_at before update on public.activities
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Data API Grants (least privilege; RLS enforces row-level authorization)
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

-- Visitors (anon) and signed-in users can read portfolio content
grant select on
  public.profile,
  public.skills,
  public.projects,
  public.project_images,
  public.courses,
  public.experience,
  public.education,
  public.activities
to anon, authenticated;

-- Only authenticated users can attempt writes; RLS restricts writes to public.admins
grant insert, update, delete on
  public.profile,
  public.skills,
  public.projects,
  public.project_images,
  public.courses,
  public.experience,
  public.education,
  public.activities
to authenticated;

-- Only authenticated users can check whether THEIR own user_id is in public.admins
revoke all on public.admins from anon;
grant select on public.admins to authenticated;

-- -----------------------------------------------------------------------------
-- 6. Row Level Security (enabled on EVERY table)
-- -----------------------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.profile enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.courses enable row level security;
alter table public.experience enable row level security;
alter table public.education enable row level security;
alter table public.activities enable row level security;

-- public.admins: each signed-in user can ONLY read their own row (no client writes)
drop policy if exists "admins_select_own" on public.admins;
create policy "admins_select_own" on public.admins
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- Helper macro note: we inline `exists (select 1 from public.admins where user_id = (select auth.uid()))`
-- directly in policies so no SECURITY DEFINER function is needed.

-- profile policies
drop policy if exists "profile_public_read" on public.profile;
create policy "profile_public_read" on public.profile
  for select to anon, authenticated using (true);

drop policy if exists "profile_admin_insert" on public.profile;
create policy "profile_admin_insert" on public.profile
  for insert to authenticated
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "profile_admin_update" on public.profile;
create policy "profile_admin_update" on public.profile
  for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "profile_admin_delete" on public.profile;
create policy "profile_admin_delete" on public.profile
  for delete to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

-- skills policies
drop policy if exists "skills_public_read" on public.skills;
create policy "skills_public_read" on public.skills
  for select to anon, authenticated using (true);

drop policy if exists "skills_admin_insert" on public.skills;
create policy "skills_admin_insert" on public.skills
  for insert to authenticated
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "skills_admin_update" on public.skills;
create policy "skills_admin_update" on public.skills
  for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "skills_admin_delete" on public.skills;
create policy "skills_admin_delete" on public.skills
  for delete to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

-- projects policies
drop policy if exists "projects_public_read" on public.projects;
create policy "projects_public_read" on public.projects
  for select to anon, authenticated using (true);

drop policy if exists "projects_admin_insert" on public.projects;
create policy "projects_admin_insert" on public.projects
  for insert to authenticated
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "projects_admin_update" on public.projects;
create policy "projects_admin_update" on public.projects
  for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "projects_admin_delete" on public.projects;
create policy "projects_admin_delete" on public.projects
  for delete to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

-- project_images policies
drop policy if exists "project_images_public_read" on public.project_images;
create policy "project_images_public_read" on public.project_images
  for select to anon, authenticated using (true);

drop policy if exists "project_images_admin_insert" on public.project_images;
create policy "project_images_admin_insert" on public.project_images
  for insert to authenticated
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "project_images_admin_update" on public.project_images;
create policy "project_images_admin_update" on public.project_images
  for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "project_images_admin_delete" on public.project_images;
create policy "project_images_admin_delete" on public.project_images
  for delete to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

-- courses policies
drop policy if exists "courses_public_read" on public.courses;
create policy "courses_public_read" on public.courses
  for select to anon, authenticated using (true);

drop policy if exists "courses_admin_insert" on public.courses;
create policy "courses_admin_insert" on public.courses
  for insert to authenticated
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "courses_admin_update" on public.courses;
create policy "courses_admin_update" on public.courses
  for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "courses_admin_delete" on public.courses;
create policy "courses_admin_delete" on public.courses
  for delete to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

-- experience policies
drop policy if exists "experience_public_read" on public.experience;
create policy "experience_public_read" on public.experience
  for select to anon, authenticated using (true);

drop policy if exists "experience_admin_insert" on public.experience;
create policy "experience_admin_insert" on public.experience
  for insert to authenticated
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "experience_admin_update" on public.experience;
create policy "experience_admin_update" on public.experience
  for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "experience_admin_delete" on public.experience;
create policy "experience_admin_delete" on public.experience
  for delete to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

-- education policies
drop policy if exists "education_public_read" on public.education;
create policy "education_public_read" on public.education
  for select to anon, authenticated using (true);

drop policy if exists "education_admin_insert" on public.education;
create policy "education_admin_insert" on public.education
  for insert to authenticated
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "education_admin_update" on public.education;
create policy "education_admin_update" on public.education
  for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "education_admin_delete" on public.education;
create policy "education_admin_delete" on public.education
  for delete to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

-- activities policies
drop policy if exists "activities_public_read" on public.activities;
create policy "activities_public_read" on public.activities
  for select to anon, authenticated using (true);

drop policy if exists "activities_admin_insert" on public.activities;
create policy "activities_admin_insert" on public.activities
  for insert to authenticated
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "activities_admin_update" on public.activities;
create policy "activities_admin_update" on public.activities
  for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "activities_admin_delete" on public.activities;
create policy "activities_admin_delete" on public.activities
  for delete to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

-- -----------------------------------------------------------------------------
-- 7. Storage Bucket ("portfolio" — public read, JPG/PNG/WebP, max 2 MB)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio',
  'portfolio',
  true,
  2097152, -- 2 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS policies (SELECT + INSERT + UPDATE + DELETE for admin; SELECT for visitors)
drop policy if exists "portfolio_storage_public_read" on storage.objects;
create policy "portfolio_storage_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'portfolio');

drop policy if exists "portfolio_storage_admin_insert" on storage.objects;
create policy "portfolio_storage_admin_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'portfolio'
    and exists (select 1 from public.admins a where a.user_id = (select auth.uid()))
  );

drop policy if exists "portfolio_storage_admin_update" on storage.objects;
create policy "portfolio_storage_admin_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'portfolio'
    and exists (select 1 from public.admins a where a.user_id = (select auth.uid()))
  )
  with check (
    bucket_id = 'portfolio'
    and exists (select 1 from public.admins a where a.user_id = (select auth.uid()))
  );

drop policy if exists "portfolio_storage_admin_delete" on storage.objects;
create policy "portfolio_storage_admin_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'portfolio'
    and exists (select 1 from public.admins a where a.user_id = (select auth.uid()))
  );

-- -----------------------------------------------------------------------------
-- 8. Seed Existing Portfolio Content (exact details only, idempotent)
-- -----------------------------------------------------------------------------
insert into public.profile (id, name, role, about, phone, email, github_url, linkedin_url)
values (
  1,
  'Srinivasan V',
  'Aspiring AI Engineer | Android Developer',
  'Python is my core language; interested in AI/ML, Flutter, Dart.',
  '+91 90929 67715',
  'srinivasanvenkadesan23@gmail.com',
  'https://github.com/sri-paavai23',
  null
)
on conflict (id) do nothing;

-- Seed skills only when table is empty
insert into public.skills (name, category, icon_key, display_order)
select v.name, v.category, v.icon_key, v.display_order
from (values
  ('Python',           'Core & AI/ML',       'code',       0),
  ('Machine Learning', 'Core & AI/ML',       'brain',      1),
  ('NLP',              'Core & AI/ML',       'message',    2),
  ('Computer Vision',  'Core & AI/ML',       'eye',        3),
  ('API integration',  'Backend & APIs',     'plug',       4),
  ('Flask',            'Backend & APIs',     'flame',      5),
  ('FastAPI',          'Backend & APIs',     'server',     6),
  ('REST APIs',        'Backend & APIs',     'globe',      7),
  ('MySQL',            'Databases',          'database',   8),
  ('MariaDB',          'Databases',          'table',      9),
  ('MongoDB',          'Databases',          'layers',     10),
  ('Git',              'Tools & Platforms',  'git-branch', 11),
  ('GitHub',           'Tools & Platforms',  'folder-git', 12),
  ('VS Code',          'Tools & Platforms',  'terminal',   13),
  ('Postman',          'Tools & Platforms',  'send',       14),
  ('Kaggle',           'Tools & Platforms',  'trophy',     15),
  ('Roboflow',         'Tools & Platforms',  'scan-eye',   16)
) as v (name, category, icon_key, display_order)
where not exists (select 1 from public.skills);

-- Seed projects
insert into public.projects (slug, name, description, tags, display_order)
values
  (
    'loading-z',
    'Loading_Z',
    'AI smart trolley: OpenCV product detection, voice interaction with NLP, speech-to-text and Gemini, ESP32-CAM hardware.',
    array['OpenCV', 'NLP', 'Speech-to-Text', 'Gemini', 'ESP32-CAM'],
    0
  ),
  (
    'matrix-ai',
    'Matrix AI',
    'Pharmacy management: billing, inventory, stock tracking.',
    array['Billing', 'Inventory', 'Stock Tracking'],
    1
  )
on conflict (slug) do nothing;

-- Seed courses
insert into public.courses (slug, name, provider, certificate_url, display_order)
values
  (
    'getting-started-with-artificial-intelligence',
    'Getting Started With Artificial Intelligence',
    'IBM',
    null,
    0
  ),
  (
    'aiml-certification',
    'AIML Certification',
    'EduSkills',
    null,
    1
  )
on conflict (slug) do nothing;

-- Seed experience only when table is empty
insert into public.experience (role, company, period, display_order)
select 'AIML Intern', 'Nextskill Technology Pvt Ltd', 'June 2026', 0
where not exists (select 1 from public.experience);

-- Seed education only when table is empty
insert into public.education (degree, institution, period, cgpa, display_order)
select 'B.E. CSE', 'Paavai Engineering College', '2024–2028', '8', 0
where not exists (select 1 from public.education);

-- Seed activities only when table is empty
insert into public.activities (name, detail, display_order)
select v.name, v.detail, v.display_order
from (values
  ('Talent Quest for India', 'Team Lead', 0),
  ('NeoNexus 36.1',          'Hackathon', 1),
  ('Pharmino Quest',         'Hackathon', 2)
) as v (name, detail, display_order)
where not exists (select 1 from public.activities);
