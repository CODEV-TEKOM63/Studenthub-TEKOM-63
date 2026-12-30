begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(20);

-- Fixture: 1 mahasiswa, 2 PJ, 3 kurator, 4 admin
insert into auth.users (id, email)
select ('00000000-0000-0000-0000-00000000000' || i)::uuid, 'rls' || i || '@example.com'
from generate_series(1, 4) i;
insert into public.student_roster (nim, email_ipb)
select 'J040426909' || i, 'rls' || i || '@example.com' from generate_series(1, 4) i;
insert into public.profiles (id, email, full_name, nim, must_change_password)
select ('00000000-0000-0000-0000-00000000000' || i)::uuid, 'rls' || i || '@example.com',
       'RLS ' || i, 'J040426909' || i, false
from generate_series(1, 4) i;
insert into public.user_roles (user_id, role) values
  ('00000000-0000-0000-0000-000000000002', 'pj_matkul'),
  ('00000000-0000-0000-0000-000000000003', 'curator'),
  ('00000000-0000-0000-0000-000000000004', 'admin');
insert into public.courses (id, code, name, semester, is_active) values
  ('10000000-0000-0000-0000-000000000001', 'TES901', 'Assigned', 'tes', true),
  ('10000000-0000-0000-0000-000000000002', 'TES902', 'Unassigned', 'tes', false);
insert into public.course_pj (user_id, course_id) values
  ('00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001');
insert into public.tasks (id, course_id, title, status) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'RLS terbit', 'published'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'RLS lain', 'published');
insert into public.task_completions (user_id, task_id) values
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001');

set local role authenticated;
select set_config('request.jwt.claim.role', 'authenticated', true);

-- Mahasiswa dengan must_change_password = true
reset role;
update public.profiles set must_change_password = true where id = '00000000-0000-0000-0000-000000000001';
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
select isnt_empty($$select 1 from public.profiles where id = '00000000-0000-0000-0000-000000000001'$$, 'baca profil sendiri');
select is_empty($$select 1 from public.courses$$, 'fitur diblokir sebelum ganti password');
reset role;
update public.profiles set must_change_password = false where id = '00000000-0000-0000-0000-000000000001';
set local role authenticated;

-- Mahasiswa normal
select isnt_empty($$select 1 from public.courses where code = 'TES901'$$, 'course aktif terbaca');
select is_empty($$select 1 from public.courses where code = 'TES902'$$, 'course nonaktif tersembunyi');
select is_empty($$select 1 from public.student_roster$$, 'mahasiswa tidak baca roster');
select throws_ok($$insert into public.bug_reports (user_id, title, description)
  values ('00000000-0000-0000-0000-000000000002', 'x', 'x')$$, '42501', null, 'bug report UID lain ditolak');
select lives_ok($$insert into public.bug_reports (user_id, title, description)
  values ('00000000-0000-0000-0000-000000000001', 'x', 'x')$$, 'bug report sendiri diterima');
select throws_ok($$insert into public.telegram_links (user_id, chat_id)
  values ('00000000-0000-0000-0000-000000000001', 1)$$, '42501', null, 'tulis telegram_links ditolak');
select throws_ok($$select * from public.admin_weekly_active_users()$$, '42501', null, 'non-admin ditolak');

-- PJ
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', true);
select lives_ok($$insert into public.tasks (course_id, title, status)
  values ('10000000-0000-0000-0000-000000000001', 'draft PJ', 'draft')$$, 'PJ insert course sendiri');
select throws_ok($$insert into public.tasks (course_id, title, status)
  values ('10000000-0000-0000-0000-000000000002', 'x', 'draft')$$, '42501', null, 'PJ insert course lain ditolak');
select throws_ok($$update public.tasks set course_id = '10000000-0000-0000-0000-000000000002'
  where id = '20000000-0000-0000-0000-000000000001'$$, '42501', null, 'PJ tidak bisa pindah course');
select is_empty($$update public.tasks set title = 'x'
  where id = '20000000-0000-0000-0000-000000000002' returning 1$$, 'PJ tidak ubah tugas course lain');

-- Kurator
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000003', true);
select lives_ok($$insert into public.announcements (title, status) values ('draft kurator', 'draft')$$, 'kurator buat draft');
select isnt_empty($$select 1 from public.announcements where title = 'draft kurator'$$, 'kurator baca draft');
select is_empty($$select 1 from public.student_roster$$, 'kurator tidak baca roster');

-- Admin
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000004', true);
select lives_ok($$insert into public.courses (code, name, semester) values ('TES903', 'Admin', 'tes')$$, 'admin tulis course');
select isnt_empty($$select 1 from public.task_completions where user_id = '00000000-0000-0000-0000-000000000001'$$, 'admin baca completion');
select lives_ok($$select * from public.admin_weekly_active_users()$$, 'admin boleh lihat WAU');

reset role;
select is_empty($$select 1 from pg_tables where schemaname = 'public' and not rowsecurity$$, 'semua tabel memakai RLS');

select * from finish();
rollback;
