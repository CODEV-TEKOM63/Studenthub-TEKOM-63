import type {
  AdminRole,
  CourseEntry,
  CourseFieldErrors,
  CourseFormInput,
  CoursePjAssignment,
  RoleUserEntry,
} from "@/types/admin-courses-roles";

export const COURSE_CODE_REGEX = /^[A-Z0-9][A-Z0-9-]{1,19}$/;
export const SEMESTER_REGEX = /^(\d{4})-(\d{4})-(ganjil|genap)$/;

export const MSG_COURSE_CODE_REQUIRED = "Kode mata kuliah wajib diisi";
export const MSG_COURSE_CODE_FORMAT =
  "Kode mata kuliah 2–20 karakter huruf kapital, angka, atau tanda hubung (contoh: KOM201)";
export const MSG_COURSE_NAME_REQUIRED = "Nama mata kuliah wajib diisi";
export const MSG_COURSE_NAME_MIN = "Nama mata kuliah minimal 2 karakter";
export const MSG_SEMESTER_REQUIRED = "Semester wajib diisi";
export const MSG_SEMESTER_FORMAT =
  "Format semester harus YYYY-YYYY-ganjil atau YYYY-YYYY-genap dengan tahun berurutan (contoh: 2026-2027-genap)";
export const MSG_COURSE_DUPLICATE =
  "Mata kuliah dengan kode dan semester tersebut sudah terdaftar";

export const MSG_PJ_DUPLICATE =
  "Mahasiswa ini sudah menjadi PJ-Matkul untuk mata kuliah tersebut";
export const MSG_PJ_INACTIVE_COURSE =
  "PJ-Matkul hanya dapat ditugaskan pada mata kuliah yang aktif";
export const MSG_PJ_INACTIVE_USER =
  "Mahasiswa nonaktif tidak dapat ditugaskan sebagai PJ-Matkul";

export const MSG_ROLE_DUPLICATE = "Mahasiswa ini sudah memiliki peran tersebut";
export const MSG_LAST_ADMIN = "Minimal harus ada satu admin";
export const MSG_ROLE_INACTIVE_USER =
  "Tidak dapat menambah peran pada akun yang dinonaktifkan";

export const ROLE_LABELS: Record<AdminRole, string> = {
  admin: "Admin",
  pj_matkul: "PJ-Matkul",
  curator: "Kurator",
};

export function normalizeCourseCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function normalizeSemester(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidSemester(raw: string): boolean {
  const normalized = normalizeSemester(raw);
  const match = SEMESTER_REGEX.exec(normalized);
  if (!match) return false;
  const startYear = Number(match[1]);
  const endYear = Number(match[2]);
  return endYear === startYear + 1;
}

export function validateCourseInput(
  input: CourseFormInput,
  existingCourses: Pick<CourseEntry, "id" | "code" | "semester">[],
  options?: { excludeId?: string },
): {
  valid: boolean;
  normalized: CourseFormInput;
  errors: CourseFieldErrors;
} {
  const normalized: CourseFormInput = {
    code: normalizeCourseCode(input.code),
    name: input.name.trim(),
    semester: normalizeSemester(input.semester),
  };

  const errors: CourseFieldErrors = {};

  if (!normalized.code) {
    errors.code = MSG_COURSE_CODE_REQUIRED;
  } else if (!COURSE_CODE_REGEX.test(normalized.code)) {
    errors.code = MSG_COURSE_CODE_FORMAT;
  }

  if (!normalized.name) {
    errors.name = MSG_COURSE_NAME_REQUIRED;
  } else if (normalized.name.length < 2) {
    errors.name = MSG_COURSE_NAME_MIN;
  }

  if (!normalized.semester) {
    errors.semester = MSG_SEMESTER_REQUIRED;
  } else if (!isValidSemester(normalized.semester)) {
    errors.semester = MSG_SEMESTER_FORMAT;
  }

  const others = options?.excludeId
    ? existingCourses.filter((c) => c.id !== options.excludeId)
    : existingCourses;

  if (!errors.code && !errors.semester) {
    const duplicate = others.some(
      (c) =>
        normalizeCourseCode(c.code) === normalized.code &&
        normalizeSemester(c.semester) === normalized.semester,
    );
    if (duplicate) {
      errors.general = MSG_COURSE_DUPLICATE;
      errors.code = MSG_COURSE_DUPLICATE;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    normalized,
    errors,
  };
}

/**
 * Toggle course active status while preserving all historical PJ assignments (REQ-10, REQ-11).
 * When a course is reactivated, automatically restores the `pj_matkul` role to any active
 * student who holds an existing assignment on that course so active assignments and roles
 * always stay consistent.
 */
export function toggleCourseActive(
  courses: readonly CourseEntry[],
  assignments: readonly CoursePjAssignment[],
  users: readonly RoleUserEntry[],
  courseId: string,
): {
  courses: CourseEntry[];
  users: RoleUserEntry[];
  restoredPjCount: number;
} {
  const target = courses.find((c) => c.id === courseId);
  if (!target) {
    return { courses: [...courses], users: [...users], restoredPjCount: 0 };
  }

  const nextActive = !target.is_active;
  const nextCourses = courses.map((course) =>
    course.id === courseId ? { ...course, is_active: nextActive } : course,
  );

  if (!nextActive) {
    return { courses: nextCourses, users: [...users], restoredPjCount: 0 };
  }

  const assignedUserIds = new Set(
    assignments.filter((a) => a.course_id === courseId).map((a) => a.user_id),
  );

  let restoredPjCount = 0;
  const nextUsers = users.map((u) => {
    if (
      !u.is_active ||
      !assignedUserIds.has(u.id) ||
      u.roles.includes("pj_matkul")
    ) {
      return u;
    }
    restoredPjCount += 1;
    return { ...u, roles: [...u.roles, "pj_matkul" as const] };
  });

  return { courses: nextCourses, users: nextUsers, restoredPjCount };
}

/**
 * Filter PJ assignments belonging to active courses only (REQ-11).
 */
export function getActiveCoursePjs(
  courses: readonly CourseEntry[],
  assignments: readonly CoursePjAssignment[],
): CoursePjAssignment[] {
  const activeCourseIds = new Set(
    courses.filter((c) => c.is_active).map((c) => c.id),
  );
  return assignments.filter((a) => activeCourseIds.has(a.course_id));
}

export function countUserPjAssignments(
  assignments: readonly CoursePjAssignment[],
  userId: string,
): number {
  return assignments.filter((a) => a.user_id === userId).length;
}

export function countAdminUsers(users: readonly RoleUserEntry[]): number {
  return users.filter((u) => u.is_active && u.roles.includes("admin")).length;
}

/**
 * Assign a student as PJ-Matkul for an active course.
 * Automatically grants `pj_matkul` role if the user does not have it yet (REQ-11).
 */
export function assignCoursePj(
  courses: readonly CourseEntry[],
  assignments: readonly CoursePjAssignment[],
  users: readonly RoleUserEntry[],
  params: { courseId: string; userId: string; actorId?: string; now?: string },
):
  | {
      ok: true;
      assignments: CoursePjAssignment[];
      users: RoleUserEntry[];
      addedPjRole: boolean;
    }
  | { ok: false; error: string } {
  const course = courses.find((c) => c.id === params.courseId);
  if (!course || !course.is_active) {
    return { ok: false, error: MSG_PJ_INACTIVE_COURSE };
  }

  const user = users.find((u) => u.id === params.userId);
  if (!user || !user.is_active) {
    return { ok: false, error: MSG_PJ_INACTIVE_USER };
  }

  const exists = assignments.some(
    (a) => a.course_id === params.courseId && a.user_id === params.userId,
  );
  if (exists) {
    return { ok: false, error: MSG_PJ_DUPLICATE };
  }

  const nextAssignment: CoursePjAssignment = {
    course_id: params.courseId,
    user_id: params.userId,
    assigned_by: params.actorId ?? "admin-mock",
    created_at: params.now ?? new Date().toISOString(),
  };

  const hadPjRole = user.roles.includes("pj_matkul");
  const nextUsers = hadPjRole
    ? [...users]
    : users.map((u) =>
        u.id === params.userId
          ? { ...u, roles: [...u.roles, "pj_matkul" as const] }
          : u,
      );

  return {
    ok: true,
    assignments: [nextAssignment, ...assignments],
    users: nextUsers,
    addedPjRole: !hadPjRole,
  };
}

/**
 * Revoke a PJ-Matkul assignment.
 * Automatically removes `pj_matkul` role when the user has no remaining
 * active-course PJ assignments (REQ-11).
 */
export function revokeCoursePj(
  courses: readonly CourseEntry[],
  assignments: readonly CoursePjAssignment[],
  users: readonly RoleUserEntry[],
  params: { courseId: string; userId: string },
): {
  assignments: CoursePjAssignment[];
  users: RoleUserEntry[];
  removedPjRole: boolean;
} {
  const existed = assignments.some(
    (a) => a.course_id === params.courseId && a.user_id === params.userId,
  );
  if (!existed) {
    return {
      assignments: [...assignments],
      users: [...users],
      removedPjRole: false,
    };
  }

  const nextAssignments = assignments.filter(
    (a) => !(a.course_id === params.courseId && a.user_id === params.userId),
  );
  const remainingActiveForUser = countUserPjAssignments(
    getActiveCoursePjs(courses, nextAssignments),
    params.userId,
  );

  let removedPjRole = false;
  const nextUsers =
    remainingActiveForUser === 0
      ? users.map((u) => {
          if (u.id !== params.userId || !u.roles.includes("pj_matkul")) {
            return u;
          }
          removedPjRole = true;
          return { ...u, roles: u.roles.filter((r) => r !== "pj_matkul") };
        })
      : [...users];

  return {
    assignments: nextAssignments,
    users: nextUsers,
    removedPjRole,
  };
}

/**
 * Grant an additional cumulative role to an active user (REQ-44).
 */
export function addUserRole(
  users: readonly RoleUserEntry[],
  params: { userId: string; role: AdminRole },
): { ok: true; users: RoleUserEntry[] } | { ok: false; error: string } {
  const user = users.find((u) => u.id === params.userId);
  if (!user || !user.is_active) {
    return { ok: false, error: MSG_ROLE_INACTIVE_USER };
  }

  if (user.roles.includes(params.role)) {
    return { ok: false, error: MSG_ROLE_DUPLICATE };
  }

  return {
    ok: true,
    users: users.map((u) =>
      u.id === params.userId ? { ...u, roles: [...u.roles, params.role] } : u,
    ),
  };
}

/**
 * Revoke a role from a user (REQ-44):
 * - Rejects revoking the last remaining `admin`.
 * - Cascades deletion of all `course_pj` assignments when revoking `pj_matkul`.
 */
export function revokeUserRole(
  users: readonly RoleUserEntry[],
  assignments: readonly CoursePjAssignment[],
  params: { userId: string; role: AdminRole },
):
  | {
      ok: true;
      users: RoleUserEntry[];
      assignments: CoursePjAssignment[];
      removedAssignmentsCount: number;
    }
  | { ok: false; error: string } {
  const user = users.find((u) => u.id === params.userId);
  if (!user || !user.roles.includes(params.role)) {
    return {
      ok: true,
      users: [...users],
      assignments: [...assignments],
      removedAssignmentsCount: 0,
    };
  }

  if (
    params.role === "admin" &&
    user.is_active &&
    countAdminUsers(users) <= 1
  ) {
    return { ok: false, error: MSG_LAST_ADMIN };
  }

  const nextUsers = users.map((u) =>
    u.id === params.userId
      ? { ...u, roles: u.roles.filter((r) => r !== params.role) }
      : u,
  );

  let nextAssignments = [...assignments];
  let removedAssignmentsCount = 0;

  if (params.role === "pj_matkul") {
    removedAssignmentsCount = assignments.filter(
      (a) => a.user_id === params.userId,
    ).length;
    nextAssignments = assignments.filter((a) => a.user_id !== params.userId);
  }

  return {
    ok: true,
    users: nextUsers,
    assignments: nextAssignments,
    removedAssignmentsCount,
  };
}
