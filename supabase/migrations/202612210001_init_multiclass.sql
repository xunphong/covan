-- 2026-12-21 — Cổng lớp 2C1 (cô Vân): schema đa lớp theo năm học, sẵn sàng lưu trữ.
-- Idempotent: chạy lại nhiều lần không lỗi.
-- Quy ước: mỗi bản ghi `classes` là MỘT lớp trong MỘT năm học; mọi bảng con đều có class_id.
-- Chưa dùng ảnh: students.photo_path để trống, sẽ gắn Supabase Storage sau.

-- ============================================================
-- 1. BẢNG
-- ============================================================

create table if not exists public.teacher_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) > 0),
  school_year text not null default '',
  status text not null default 'active' check (status in ('active', 'archived')),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (teacher_id, school_year, name)
);
create index if not exists idx_classes_teacher on public.classes(teacher_id);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  code text not null,
  full_name text not null default '',
  gender text not null default '',
  dob date,
  role text not null default 'Học sinh',
  grades jsonb not null default '{}'::jsonb,
  photo_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (class_id, code)
);
create index if not exists idx_students_class on public.students(class_id);

create table if not exists public.guardians (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  relation text not null check (relation in ('father', 'mother')),
  full_name text not null default '',
  phone text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, relation)
);
create index if not exists idx_guardians_class on public.guardians(class_id);
create index if not exists idx_guardians_student on public.guardians(student_id);

create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null default '',
  content text not null default '',
  type text not null default 'info' check (type in ('info', 'poll')),
  agree_label text not null default 'Có',
  disagree_label text not null default 'Không',
  allow_other boolean not null default true,
  audience text not null default 'all',
  status text not null default 'sent' check (status in ('draft', 'sent')),
  due_date date,
  public_token uuid not null unique default gen_random_uuid(),
  token_revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_notices_class_created on public.notices(class_id, created_at desc);

create table if not exists public.responses (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  notice_id uuid not null references public.notices(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  choice text not null check (choice in ('agree', 'disagree', 'other')),
  comment text not null default '',
  father_name text not null default '',
  mother_name text not null default '',
  parents jsonb not null default '[]'::jsonb,
  submitted_at timestamptz not null default now(),
  unique (notice_id, student_id)
);
create index if not exists idx_responses_class on public.responses(class_id);
create index if not exists idx_responses_notice on public.responses(notice_id);

create table if not exists public.change_requests (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  response_id uuid not null references public.responses(id) on delete cascade,
  reason text not null default '',
  requested_at timestamptz not null default now(),
  resolved boolean not null default false,
  resolved_at timestamptz
);
create index if not exists idx_change_requests_response on public.change_requests(response_id);
create unique index if not exists idx_change_requests_one_open on public.change_requests(response_id) where not resolved;

-- Nhật ký truy cập cổng phụ huynh (chỉ dùng cho rate limit + điều tra sự cố).
create table if not exists public.parent_access_log (
  id bigint generated always as identity primary key,
  notice_token uuid,
  action text not null default '',
  success boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_parent_access_log_token_time on public.parent_access_log(notice_token, created_at desc);
