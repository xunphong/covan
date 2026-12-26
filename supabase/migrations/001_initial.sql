-- ============================================================================
-- Migration 001: Schema ban đầu cho "Cổng giáo viên — Cô Vân"
-- Project: co-van-tieu-hoc (ref: senumolysexdfoluaefi)
-- Chạy toàn bộ file này trong Supabase Dashboard > SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  role text default 'teacher',
  created_at timestamptz default now()
);

-- ID dùng text vì ứng dụng sinh mã dạng hs_xxx, nt_xxx, ph_xxx...
create table if not exists students (
  id text primary key,
  code text not null,
  full_name text not null,
  gender text default '',
  dob text default '',
  role text default 'Học sinh',
  photo text default '',
  created_at timestamptz default now()
);

create table if not exists parents (
  id text primary key,
  student_id text references students(id) on delete cascade,
  relation text check (relation in ('father','mother')) not null,
  full_name text not null,
  phone text not null,
  created_at timestamptz default now()
);

create table if not exists notices (
  id text primary key,
  public_token text unique not null,
  title text not null,
  content text not null,
  type text check (type in ('poll','info')) default 'poll',
  agree_label text default 'Có',
  disagree_label text default 'Không',
  allow_other boolean default true,
  audience text default 'all',
  status text check (status in ('sent','draft')) default 'sent',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  due_date text default ''
);

create table if not exists responses (
  id text primary key,
  notice_id text references notices(id) on delete cascade,
  student_id text references students(id) on delete cascade,
  choice text check (choice in ('agree','disagree','other')),
  comment text default '',
  submitted_at timestamptz default now(),
  change_request jsonb default null,
  unique (notice_id, student_id)
);

create table if not exists homework (
  id text primary key,
  title text not null,
  assigned_date text default '',
  due_date text default '',
  items jsonb default '[]',
  reminder text default '',
  created_at timestamptz default now()
);

alter table profiles enable row level security;
alter table students enable row level security;
alter table parents enable row level security;
alter table notices enable row level security;
alter table responses enable row level security;
alter table homework enable row level security;

-- Lưu ý bảo mật: bản miễn phí hiện dùng chung một mật khẩu giáo viên ở phía
-- trình duyệt, chưa có đăng nhập Supabase Auth. Vì vậy các bảng dữ liệu lớp tạm
-- mở quyền cho khóa anon để ứng dụng đọc/ghi được. Không nên lưu dữ liệu thật
-- nhạy cảm cho tới khi có đăng nhập và RPC riêng cho phụ huynh.
-- Cấp quyền bảng cho khóa anon/authenticated (RLS sẽ lọc tiếp).
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;

drop policy if exists profiles_teacher_own on profiles;
create policy profiles_teacher_own on profiles for all to authenticated
  using ( auth.uid() = id ) with check ( auth.uid() = id );

drop policy if exists students_public_all on students;
create policy students_public_all on students for all to anon, authenticated
  using ( true ) with check ( true );

drop policy if exists parents_public_all on parents;
create policy parents_public_all on parents for all to anon, authenticated
  using ( true ) with check ( true );

drop policy if exists notices_public_all on notices;
create policy notices_public_all on notices for all to anon, authenticated
  using ( true ) with check ( true );

drop policy if exists responses_public_all on responses;
create policy responses_public_all on responses for all to anon, authenticated
  using ( true ) with check ( true );

drop policy if exists homework_public_all on homework;
create policy homework_public_all on homework for all to anon, authenticated
  using ( true ) with check ( true );

create or replace function rpc_verify_parent(p_token text, p_phone text)
returns table (
  student_id text,
  student_code text,
  student_full_name text,
  student_role text,
  notice_id text,
  notice_title text,
  notice_content text,
  notice_type text,
  notice_due_date text,
  already_responded boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_notice_id text;
  v_student_id text;
begin
  select id into v_notice_id from notices where public_token = p_token limit 1;
  if v_notice_id is null then return; end if;

  select s.id into v_student_id
  from students s
  join parents p on p.student_id = s.id
  where regexp_replace(p.phone, '\D', '', 'g') = regexp_replace(p_phone, '\D', '', 'g')
  limit 1;
  if v_student_id is null then return; end if;

  already_responded := exists (
    select 1 from responses where notice_id = v_notice_id and student_id = v_student_id
  );

  return query
  select s.id, s.code, s.full_name, s.role, n.id, n.title, n.content, n.type, n.due_date, already_responded
  from students s
  join notices n on n.id = v_notice_id
  where s.id = v_student_id;
end;
$$;

create or replace function rpc_submit_response(
  p_notice_id text,
  p_student_id text,
  p_choice text,
  p_comment text
)
returns table (ok boolean, response_id text, message text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id text;
begin
  if exists (select 1 from responses where notice_id = p_notice_id and student_id = p_student_id) then
    return query select false, null::text, 'Đã gửi phản hồi cho thông báo này rồi.';
    return;
  end if;

  v_id := 'rp_' || replace(gen_random_uuid()::text, '-', '');
  insert into responses (id, notice_id, student_id, choice, comment, submitted_at)
  values (v_id, p_notice_id, p_student_id, p_choice, p_comment, now());
  return query select true, v_id, 'Đã gửi phản hồi.';
exception when others then
  return query select false, null::text, sqlerrm();
end;
$$;

create or replace function rpc_request_change(
  p_notice_id text,
  p_student_id text,
  p_reason text
)
returns table (ok boolean, message text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_resp_id text;
  v_cr jsonb;
begin
  select id into v_resp_id from responses
  where notice_id = p_notice_id and student_id = p_student_id limit 1;
  if v_resp_id is null then return query select false, 'Chưa có phản hồi.'; return; end if;

  select change_request into v_cr from responses where id = v_resp_id;
  if v_cr ? 'resolved' and (v_cr->>'resolved')::boolean = false then
    return query select false, 'Yêu cầu trước đó đang chờ xử lý.';
    return;
  end if;

  update responses
  set change_request = jsonb_build_object(
    'reason', coalesce(nullif(trim(p_reason), ''), 'Phụ huynh muốn điều chỉnh.'),
    'requested_at', now(),
    'resolved', false
  )
  where id = v_resp_id;
  return query select true, 'Đã gửi yêu cầu chỉnh sửa.';
end;
$$;
