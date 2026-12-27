-- MIGRASI 1: ROSTER & PROFILES

-- Status akun mahasiswa
CREATE TYPE account_status AS ENUM (
    'registered',
    'password_sent',
    'verified',
    'disabled'
);

-- Status sebelum akun dinonaktifkan
CREATE TYPE account_recovery_status AS ENUM (
    'registered',
    'password_sent',
    'verified'
);

-- Role pengguna
CREATE TYPE app_role AS ENUM (
    'admin',
    'pj_matkul',
    'curator'
);

-- STUDENT ROSTER

CREATE TABLE public.student_roster (
    nim TEXT PRIMARY KEY,

    email_ipb TEXT UNIQUE NOT NULL,

    status account_status
        NOT NULL DEFAULT 'registered',

    status_before_disabled account_recovery_status,

    password_sent_at TIMESTAMPTZ,

    verified_at TIMESTAMPTZ,

    auth_user_id UUID UNIQUE
        REFERENCES auth.users(id)
        ON DELETE SET NULL,

    created_by UUID
        REFERENCES auth.users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_nim
        CHECK (nim ~ '^[A-Z][0-9]{10}$')
);

-- PROFILES

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    email TEXT NOT NULL,

    full_name TEXT NOT NULL,

    nim TEXT UNIQUE NOT NULL
        REFERENCES public.student_roster(nim),

    is_active BOOLEAN
        NOT NULL DEFAULT TRUE,

    must_change_password BOOLEAN
        NOT NULL DEFAULT FALSE,

    password_changed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()
);

-- USER ROLES

CREATE TABLE public.user_roles (
    user_id UUID NOT NULL
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    role app_role NOT NULL,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    PRIMARY KEY (user_id, role)
);

-- AUTH ATTEMPTS

CREATE TABLE public.auth_attempts (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    identifier TEXT NOT NULL,

    ip_hash TEXT NOT NULL,

    attempt_type TEXT NOT NULL,

    success BOOLEAN NOT NULL DEFAULT FALSE,

    attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- INDEXX

CREATE INDEX idx_auth_activation_identifier
ON public.auth_attempts (identifier, attempted_at)
WHERE attempt_type = 'activation_email';

CREATE INDEX idx_auth_activation_ip
ON public.auth_attempts (ip_hash, attempted_at)
WHERE attempt_type = 'activation_ip';

CREATE INDEX idx_auth_login
ON public.auth_attempts (
    identifier,
    ip_hash,
    attempted_at
)
WHERE attempt_type = 'login';

-- DAILY ACTIVITY

CREATE TABLE public.daily_activity (
    user_id UUID NOT NULL
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    activity_date DATE NOT NULL DEFAULT CURRENT_DATE,

    first_source TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (user_id, activity_date)
);
