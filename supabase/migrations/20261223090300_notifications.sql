create type public.notification_channel as enum ('email','telegram');
create type public.notification_status as enum ('sent','failed');
create type public.email_provider as enum ('brevo','gmail','memory');
create type public.email_purpose as enum ('password','reset','reminder');
create type public.email_status as enum ('sending','sent','failed');
create type public.telegram_update_status as enum ('processing','processed','failed');

create table public.notification_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  email_enabled boolean not null default true,
  telegram_enabled boolean not null default false,
  remind_days int[] not null default '{1,0}'
);

create function public.create_default_preferences() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notification_preferences (user_id) values (new.id)
  on conflict do nothing;
  return new;
end $$;

create trigger profiles_default_preferences after insert on public.profiles
  for each row execute function public.create_default_preferences();

create table public.notification_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  channel public.notification_channel not null,
  item_type text not null,
  item_id uuid not null,
  kind text not null,
  status public.notification_status,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  unique (user_id, channel, item_type, item_id, kind),
  check ((sent_at is not null) = (status is not distinct from 'sent'))
);

create table public.email_log (
  id uuid primary key default gen_random_uuid(),
  recipient text not null,
  provider public.email_provider not null,
  purpose public.email_purpose not null,
  status public.email_status not null default 'sending',
  provider_message_id text,
  error_code text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index email_log_quota_idx on public.email_log (provider, created_at);

create table public.telegram_updates (
  update_id bigint primary key,
  status public.telegram_update_status not null default 'processing',
  created_at timestamptz not null default now()
);
create index telegram_updates_recovery_idx on public.telegram_updates (status, created_at);

create table public.telegram_link_attempts (
  id bigint generated always as identity primary key,
  chat_id bigint not null,
  attempted_at timestamptz not null default now()
);
create index telegram_link_attempts_idx on public.telegram_link_attempts (chat_id, attempted_at);