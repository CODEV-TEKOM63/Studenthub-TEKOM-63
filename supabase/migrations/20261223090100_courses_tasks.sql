-- TASK STATUS

CREATE TYPE task_status AS ENUM (
    'draft',
    'published'
);

-- COURSE TABLE

CREATE TABLE public.courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    code TEXT NOT NULL,

    name TEXT NOT NULL,

    semester TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_course_semester
        UNIQUE (code, semester)
);

-- COURSE PJ

CREATE TABLE public.course_pj (
    user_id UUID NOT NULL
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    course_id UUID NOT NULL
        REFERENCES public.courses(id)
        ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (user_id, course_id)
);

-- TASKS

CREATE TABLE public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    course_id UUID NOT NULL
        REFERENCES public.courses(id)
        ON DELETE CASCADE,

    title TEXT NOT NULL,

    description TEXT,

    status task_status NOT NULL DEFAULT 'draft',

    due_at TIMESTAMPTZ,

    links TEXT[] NOT NULL DEFAULT '{}',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- TASK COMPLETIONS

CREATE TABLE public.task_completions (
    user_id UUID NOT NULL
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    task_id UUID NOT NULL
        REFERENCES public.tasks(id)
        ON DELETE CASCADE,

    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (user_id, task_id)
);

-- INDEX COURSE

CREATE INDEX idx_tasks_course
ON public.tasks(course_id);

CREATE INDEX idx_tasks_status
ON public.tasks(status);

CREATE INDEX idx_tasks_due
ON public.tasks(due_at);

CREATE INDEX idx_tasks_course_status_due
ON public.tasks(course_id, status, due_at);


