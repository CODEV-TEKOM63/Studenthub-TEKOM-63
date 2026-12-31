-- Task meminta "course aktif", jadi pastikan ada kolom is_active di courses
alter table public.courses add column if not exists is_active boolean not null default true;

create or replace function public.has_role(p_role text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.user_roles r
    join public.profiles p on p.id = r.user_id
    where r.user_id = (select auth.uid()) and r.role::text = p_role and p.is_active
  );
$$;

create or replace function public.password_ok() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active and not p.must_change_password
  );
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select public.has_role('admin') and public.password_ok();
$$;

create or replace function public.can_manage_content() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select (public.has_role('admin') or public.has_role('curator')) and public.password_ok();
$$;

create or replace function public.is_pj_for_course(p_course_id uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select public.has_role('pj_matkul') and public.password_ok() and exists (
    select 1 from public.course_pj c
    where c.user_id = (select auth.uid()) and c.course_id = p_course_id
  );
$$;

create or replace function public.admin_weekly_active_users()
returns table (active_users bigint, total_users bigint)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_today date := (now() at time zone 'Asia/Jakarta')::date;
begin
  if not public.is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;
  return query select
    (select count(distinct d.user_id) from public.daily_activity d
      join public.profiles p on p.id = d.user_id
      join public.student_roster s on s.nim = p.nim
      where d.activity_date between v_today - 6 and v_today
        and p.is_active and s.status::text <> 'disabled'),
    (select count(*) from public.student_roster s where s.status::text <> 'disabled');
end $$;

revoke execute on function
  public.has_role(text), public.password_ok(), public.is_admin(), public.can_manage_content(),
  public.is_pj_for_course(uuid), public.admin_weekly_active_users()
  from public, anon;
grant execute on function
  public.has_role(text), public.password_ok(), public.is_admin(), public.can_manage_content(),
  public.is_pj_for_course(uuid), public.admin_weekly_active_users()
  to authenticated, service_role;