do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
end $$;

-- Hak tabel; baris tetap dibatasi RLS
revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

create policy profiles_read_own on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_admin_read on public.profiles for select to authenticated
  using ((select public.is_admin()));

create policy user_roles_read_own on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));
create policy user_roles_admin_all on public.user_roles for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy student_roster_admin_all on public.student_roster for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy courses_read_active on public.courses for select to authenticated
  using (is_active and (select public.password_ok()));
create policy courses_admin_all on public.courses for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy course_pj_read on public.course_pj for select to authenticated
  using ((user_id = (select auth.uid()) and (select public.password_ok())) or (select public.is_admin()));
create policy course_pj_admin_write on public.course_pj for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy tasks_read_published on public.tasks for select to authenticated
  using (status = 'published' and (select public.password_ok()));
create policy tasks_read_manage on public.tasks for select to authenticated
  using ((select public.is_admin()) or public.is_pj_for_course(course_id));
create policy tasks_pj_insert on public.tasks for insert to authenticated
  with check (public.is_pj_for_course(course_id));
create policy tasks_pj_update on public.tasks for update to authenticated
  using (public.is_pj_for_course(course_id)) with check (public.is_pj_for_course(course_id));
create policy tasks_pj_delete on public.tasks for delete to authenticated
  using (public.is_pj_for_course(course_id));

create policy task_completions_own on public.task_completions for all to authenticated
  using (user_id = (select auth.uid()) and (select public.password_ok()))
  with check (user_id = (select auth.uid()) and (select public.password_ok()));
create policy task_completions_admin_read on public.task_completions for select to authenticated
  using ((select public.is_admin()));

do $$
declare t text;
begin
  foreach t in array array['announcements','scholarships','competitions','academic_pages'] loop
    execute format($f$create policy %I on public.%I for select to authenticated
      using (status = 'published' and (select public.password_ok()))$f$, t || '_read_published', t);
    execute format($f$create policy %I on public.%I for all to authenticated
      using ((select public.can_manage_content()))
      with check ((select public.can_manage_content()))$f$, t || '_manage', t);
  end loop;

  foreach t in array array['bookmarks','notification_preferences'] loop
    execute format($f$create policy %I on public.%I for all to authenticated
      using (user_id = (select auth.uid()) and (select public.password_ok()))
      with check (user_id = (select auth.uid()) and (select public.password_ok()))$f$, t || '_own', t);
  end loop;

  foreach t in array array['telegram_links','telegram_link_codes'] loop
    execute format($f$create policy %I on public.%I for select to authenticated
      using (user_id = (select auth.uid()) and (select public.password_ok()))$f$, t || '_read_own', t);
  end loop;

  foreach t in array array['notification_log','email_log','auth_attempts','daily_activity'] loop
    execute format($f$create policy %I on public.%I for select to authenticated
      using ((select public.is_admin()))$f$, t || '_admin_read', t);
  end loop;
end $$;

-- Tanpa password_ok(): perlu dicocokkan dengan design
create policy daily_activity_insert_own on public.daily_activity for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy bug_reports_insert_own on public.bug_reports for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy bug_reports_admin_read on public.bug_reports for select to authenticated
  using ((select public.is_admin()));
create policy bug_reports_admin_update on public.bug_reports for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- telegram_updates & telegram_link_attempts: sengaja tanpa policy
