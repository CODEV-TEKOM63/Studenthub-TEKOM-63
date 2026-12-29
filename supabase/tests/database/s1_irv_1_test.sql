begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(13);

-- CHECK NIM (23514 = check_violation)
select throws_ok($$insert into public.student_roster (nim, email_ipb) values ('G64200001', 't1@example.com')$$,
  '23514', null, 'NIM G64200001 ditolak');
select throws_ok($$insert into public.student_roster (nim, email_ipb) values ('1234567890', 't2@example.com')$$,
  '23514', null, 'NIM 10 digit ditolak');
select throws_ok($$insert into public.student_roster (nim, email_ipb) values ('J04042690991', 't3@example.com')$$,
  '23514', null, 'NIM 12 karakter ditolak');
select throws_ok($$insert into public.student_roster (nim, email_ipb) values ('j0404269099', 't4@example.com')$$,
  '23514', null, 'NIM huruf kecil ditolak');

-- UNIQUE courses(code, semester)
select lives_ok($$insert into public.courses (code, name, semester) values ('TES101', 'Tes', 'sem-1')$$,
  'course pertama diterima');
select throws_ok($$insert into public.courses (code, name, semester) values ('TES101', 'Tes', 'sem-1')$$,
  '23505', null, 'kode sama di semester sama ditolak');
select lives_ok($$insert into public.courses (code, name, semester) values ('TES101', 'Tes', 'sem-2')$$,
  'kode sama di semester berbeda diterima');

-- Preferensi default
insert into public.student_roster (nim, email_ipb) values ('J0404269099', 't5@example.com');
insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000099', 't5@example.com');
insert into public.profiles (id, email, full_name, nim)
values ('00000000-0000-0000-0000-000000000099', 't5@example.com', 'User Tes', 'J0404269099');
update public.profiles set full_name = 'User Tes 2' where id = '00000000-0000-0000-0000-000000000099';
select results_eq(
  $$select email_enabled, telegram_enabled, remind_days from public.notification_preferences
    where user_id = '00000000-0000-0000-0000-000000000099'$$,
  $$values (true, false, '{1,0}'::int[])$$,
  'preferensi default dibuat tepat sekali');

-- source
select col_is_null('public', 'announcements', 'source', 'announcements.source boleh NULL');
select col_not_null('public', 'scholarships', 'source', 'scholarships.source NOT NULL');
select col_not_null('public', 'competitions', 'source', 'competitions.source NOT NULL');

-- Enum
select enum_has_labels('public', 'content_status', array['draft','published','archived'],
  'content_status memakai archived');
select is_empty(
  $$select t.typname, e.enumlabel
    from pg_enum e join pg_type t on t.oid = e.enumtypid
    where e.enumlabel = 'expired'
      and t.typnamespace = 'public'::regnamespace$$,
  'tidak ada enum expired di schema public');