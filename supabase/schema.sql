-- =============================================================================
-- Pose Atelier — Supabase Free Tier Schema
-- Run this once in your Supabase SQL Editor (https://supabase.com/dashboard)
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Studio Settings (single-row studio configuration)
create table if not exists studio_settings (
  id text primary key default 'default',
  studio_name text not null default 'Atelier Nord',
  tagline text not null default 'Editorial Portrait & Storyboard Studio',
  logo_url text,
  whatsapp_phone text not null default '',
  default_language text not null default 'en' check (default_language in ('en', 'sv')),
  dashboard_password text not null default 'studio1234',
  updated_at timestamptz not null default now()
);

insert into studio_settings (id) values ('default') on conflict (id) do nothing;

-- 2. Reusable Personal Pose Library
create table if not exists library_poses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  client_cue text not null default '',
  photographer_note text not null default '',
  image_url text,
  svg_sketch text,
  tags text[] not null default '{}',
  source text not null default 'upload' check (source in ('upload', 'ai_sketch', 'ai_photo')),
  created_at timestamptz not null default now()
);

-- 3. Shoots
create table if not exists shoots (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  client_name text not null,
  shoot_date text,
  location text not null default '',
  welcome_message text not null default '',
  language text not null default 'en' check (language in ('en', 'sv')),
  share_token text not null unique,
  pin_code text,
  allow_client_uploads boolean not null default true,
  status text not null default 'draft' check (status in ('draft', 'in_review', 'submitted')),
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shoots_share_token on shoots (share_token);

-- 4. Shoot Looks / Scenes
create table if not exists shoot_looks (
  id uuid primary key default gen_random_uuid(),
  shoot_id uuid not null references shoots(id) on delete cascade,
  title text not null,
  description text not null default '',
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_shoot_looks_shoot_id on shoot_looks (shoot_id, order_index);

-- 5. Shoot Poses (curated poses inside each Look)
create table if not exists shoot_poses (
  id uuid primary key default gen_random_uuid(),
  look_id uuid not null references shoot_looks(id) on delete cascade,
  shoot_id uuid not null references shoots(id) on delete cascade,
  library_pose_id uuid references library_poses(id) on delete set null,
  title text not null,
  client_cue text not null default '',
  photographer_note text not null default '',
  image_url text,
  svg_sketch text,
  tags text[] not null default '{}',
  source text not null default 'upload' check (source in ('upload', 'ai_sketch', 'ai_photo', 'library')),
  order_index integer not null default 0,
  client_vote text check (client_vote in ('love', 'maybe', 'pass')),
  shot_completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_shoot_poses_look_id on shoot_poses (look_id, order_index);
create index if not exists idx_shoot_poses_shoot_id on shoot_poses (shoot_id);

-- 6. Per-Pose Comments (Client <-> Photographer)
create table if not exists pose_comments (
  id uuid primary key default gen_random_uuid(),
  shoot_pose_id uuid not null references shoot_poses(id) on delete cascade,
  author_role text not null check (author_role in ('client', 'photographer')),
  author_name text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_pose_comments_pose_id on pose_comments (shoot_pose_id, created_at);

-- 6b. Optional Client Inspiration Uploads (per shoot)
create table if not exists client_inspirations (
  id uuid primary key default gen_random_uuid(),
  shoot_id uuid not null references shoots(id) on delete cascade,
  uploader_name text not null,
  image_url text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_client_inspirations_shoot_id on client_inspirations (shoot_id, created_at);

-- 7. Public Storage Bucket for Pose Reference Photos & Studio Logo
insert into storage.buckets (id, name, public)
values ('pose-images', 'pose-images', true)
on conflict (id) do nothing;

-- Allow public read access to uploaded pose images (writes happen via server service role key)
drop policy if exists "Public Read Pose Images" on storage.objects;
create policy "Public Read Pose Images"
  on storage.objects for select
  using (bucket_id = 'pose-images');

-- 8. Grant full table/sequence access to service_role (required on newer Supabase projects)
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

