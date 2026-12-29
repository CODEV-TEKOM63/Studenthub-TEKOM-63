import type {
  CourseEntry,
  CoursePjAssignment,
  RoleUserEntry,
} from "@/types/admin-courses-roles";

/**
 * Fictional TEK 63 courses, PJ assignments, and role fixtures for S1-RAF-2 mock UI.
 * Never store real student data in the repository.
 */
export const MOCK_COURSES: CourseEntry[] = [
  {
    id: "course-001",
    code: "KOM201",
    name: "Basis Data",
    semester: "2026-2027-genap",
    is_active: true,
    created_at: "2026-12-20T08:00:00Z",
  },
  {
    id: "course-002",
    code: "KOM202",
    name: "Algoritma dan Pemrograman",
    semester: "2026-2027-genap",
    is_active: true,
    created_at: "2026-12-20T08:05:00Z",
  },
  {
    id: "course-003",
    code: "TEK204",
    name: "Jaringan Komputer Dasar",
    semester: "2026-2027-genap",
    is_active: true,
    created_at: "2026-12-20T08:10:00Z",
  },
  {
    id: "course-004",
    code: "MAT102",
    name: "Kalkulus Dasar",
    semester: "2026-2027-ganjil",
    is_active: false,
    created_at: "2026-08-10T08:00:00Z",
  },
];

export const MOCK_ROLE_USERS: RoleUserEntry[] = [
  {
    id: "user-001",
    nim: "J0404269001",
    full_name: "Alya Pratama (Fiktif)",
    email: "alya.pratama@apps.ipb.ac.id",
    is_active: true,
    roles: ["admin"],
  },
  {
    id: "user-002",
    nim: "J0404269002",
    full_name: "Bima Saputra (Fiktif)",
    email: "bima.saputra@apps.ipb.ac.id",
    is_active: true,
    roles: ["admin", "pj_matkul"],
  },
  {
    id: "user-003",
    nim: "J0404269003",
    full_name: "Citra Kusuma (Fiktif)",
    email: "citra.kusuma@apps.ipb.ac.id",
    is_active: true,
    roles: ["pj_matkul", "curator"],
  },
  {
    id: "user-004",
    nim: "J0404269004",
    full_name: "Dimas Nugroho (Fiktif)",
    email: "dimas.nugroho@apps.ipb.ac.id",
    is_active: true,
    roles: ["curator"],
  },
  {
    id: "user-005",
    nim: "J0404269005",
    full_name: "Eka Wulandari (Fiktif)",
    email: "eka.wulandari@apps.ipb.ac.id",
    is_active: false,
    roles: [],
  },
  {
    id: "user-006",
    nim: "J0404269006",
    full_name: "Farhan Hidayat (Fiktif)",
    email: "farhan.hidayat@apps.ipb.ac.id",
    is_active: true,
    roles: [],
  },
];

export const MOCK_COURSE_PJS: CoursePjAssignment[] = [
  {
    course_id: "course-001",
    user_id: "user-002",
    assigned_by: "user-001",
    created_at: "2026-12-21T08:00:00Z",
  },
  {
    course_id: "course-002",
    user_id: "user-003",
    assigned_by: "user-001",
    created_at: "2026-12-21T08:15:00Z",
  },
  {
    course_id: "course-003",
    user_id: "user-003",
    assigned_by: "user-001",
    created_at: "2026-12-21T08:30:00Z",
  },
  // Historical assignment on inactive course (kept for audit trail, hidden from active PJ list)
  {
    course_id: "course-004",
    user_id: "user-002",
    assigned_by: "user-001",
    created_at: "2026-08-15T08:00:00Z",
  },
];
