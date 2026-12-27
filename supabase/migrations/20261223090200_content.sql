-- CONTENT STATUS

CREATE TYPE content_status AS ENUM (
	'draft',
	'published',
	'archived'
);

-- ANNOUNCEMENTS

CREATE TABLE public.announcements (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

	title TEXT NOT NULL,

	description TEXT,

	status content_status NOT NULL DEFAULT 'draft',

	published_at TIMESTAMPTZ,

	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- SCHOLARSHIP

CREATE TABLE public.scholarships (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

	title TEXT NOT NULL,

	description TEXT,

	source TEXT NOT NULL,

	deadline TIMESTAMPTZ,

	status content_status NOT NULL DEFAULT 'draft',

	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- COMPETITIONS

CREATE TABLE public.competitions (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

	title TEXT NOT NULL,

	description TEXT,

	source TEXT NOT NULL,

	deadline TIMESTAMPTZ,

	status content_status NOT NULL DEFAULT 'draft',

	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ANNOUNCEMENT 

alter table public.announcements add column source text;

create table public.academic_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  source text,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.bookmarks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  item_type text not null,
  item_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_type, item_id)
);

create table public.telegram_links (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  chat_id bigint not null unique,
  linked_at timestamptz not null default now()
);

create table public.telegram_link_codes (
  code_hash text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  screenshot_url text,
  created_at timestamptz not null default now()
);