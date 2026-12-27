-- Seed data for student_roster, courses, tasks, announcements, scholarships, and competitions

insert into public.student_roster (nim, email_ipb)
select 'J0404269' || lpad(i::text, 3, '0'), 'mahasiswa' || i || '@example.com'
from generate_series(1, 10) as i;

insert into public.courses (code, name, semester)
select 'DMY10' || i, 'Mata Kuliah Contoh ' || i, '2026-ganjil'
from generate_series(1, 5) as i;

insert into public.tasks (course_id, title, description, status, due_at)
select c.id, 'Tugas ' || n || ' ' || c.code, 'Deskripsi contoh.', 'published',
       now() + n * interval '7 days'
from public.courses c
cross join generate_series(1, 2) as n;

insert into public.announcements (title, description, status, published_at)
select 'Pengumuman Contoh ' || i, 'Isi contoh.', 'published', now()
from generate_series(1, 5) as i;

insert into public.scholarships (title, description, source, deadline, status)
select 'Beasiswa Contoh ' || i, 'Isi contoh.', 'https://example.com',
       now() + interval '30 days', 'published'
from generate_series(1, 5) as i;

insert into public.competitions (title, description, source, deadline, status)
select 'Lomba Contoh ' || i, 'Isi contoh.', 'https://example.com',
       now() + interval '30 days', 'published'
from generate_series(1, 5) as i;