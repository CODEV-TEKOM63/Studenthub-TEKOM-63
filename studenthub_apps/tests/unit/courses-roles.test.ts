import { describe, expect, it } from "vitest";
import {
  MOCK_COURSE_PJS,
  MOCK_COURSES,
  MOCK_ROLE_USERS,
} from "@/lib/fixtures/courses-roles";
import {
  addUserRole,
  assignCoursePj,
  getActiveCoursePjs,
  isValidSemester,
  MSG_COURSE_DUPLICATE,
  MSG_LAST_ADMIN,
  MSG_PJ_DUPLICATE,
  MSG_PJ_INACTIVE_COURSE,
  MSG_PJ_INACTIVE_USER,
  MSG_ROLE_DUPLICATE,
  MSG_ROLE_INACTIVE_USER,
  MSG_SEMESTER_FORMAT,
  revokeCoursePj,
  revokeUserRole,
  toggleCourseActive,
  validateCourseInput,
} from "@/lib/validators/courses-roles";

describe("REQ-10 — validasi mata kuliah & semester", () => {
  it.each(["2026-2027-genap", "2026-2027-ganjil", " 2025-2026-GENAP "])(
    "menerima format semester valid %j",
    (semester) => {
      expect(isValidSemester(semester)).toBe(true);
    },
  );

  it.each([
    "",
    "2026-2028-genap",
    "2027-2026-genap",
    "2026/2027-genap",
    "2026-2027-pendek",
    "genap-2026-2027",
  ])("menolak format semester invalid %j", (semester) => {
    expect(isValidSemester(semester)).toBe(false);
    const res = validateCourseInput(
      { code: "KOM301", name: "Sistem Operasi", semester },
      MOCK_COURSES,
    );
    expect(res.valid).toBe(false);
    if (semester) {
      expect(res.errors.semester).toBe(MSG_SEMESTER_FORMAT);
    }
  });

  it("menolak duplikat (code, semester) tetapi mengizinkan kode sama di semester berbeda", () => {
    const dup = validateCourseInput(
      { code: " kom201 ", name: "Basis Data", semester: "2026-2027-genap" },
      MOCK_COURSES,
    );
    expect(dup.valid).toBe(false);
    expect(dup.errors.general).toBe(MSG_COURSE_DUPLICATE);

    const nextSemester = validateCourseInput(
      { code: "kom201", name: "Basis Data", semester: "2027-2028-ganjil" },
      MOCK_COURSES,
    );
    expect(nextSemester.valid).toBe(true);
    expect(nextSemester.normalized.code).toBe("KOM201");
  });

  it("menonaktifkan mata kuliah menyembunyikan PJ dari daftar aktif tanpa menghapus histori", () => {
    expect(getActiveCoursePjs(MOCK_COURSES, MOCK_COURSE_PJS)).toHaveLength(3);

    const toggled = toggleCourseActive(
      MOCK_COURSES,
      MOCK_COURSE_PJS,
      MOCK_ROLE_USERS,
      "course-001",
    );
    expect(toggled.courses.find((c) => c.id === "course-001")?.is_active).toBe(
      false,
    );
    // Histori assignment tidak dihapus
    expect(MOCK_COURSE_PJS).toHaveLength(4);
    // Daftar PJ aktif berkurang 1
    expect(getActiveCoursePjs(toggled.courses, MOCK_COURSE_PJS)).toHaveLength(
      2,
    );
  });

  it("memulihkan peran pj_matkul saat course direaktivasi (deactivate -> revoke -> reactivate)", () => {
    // 1. Nonaktifkan KOM202 (course-002)
    const deactivated = toggleCourseActive(
      MOCK_COURSES,
      MOCK_COURSE_PJS,
      MOCK_ROLE_USERS,
      "course-002",
    );
    // 2. Cabut PJ user-003 dari TEK204 (course-003) -> role pj_matkul terhapus
    const revoked = revokeCoursePj(
      deactivated.courses,
      MOCK_COURSE_PJS,
      deactivated.users,
      { courseId: "course-003", userId: "user-003" },
    );
    expect(revoked.removedPjRole).toBe(true);
    expect(revoked.users.find((u) => u.id === "user-003")?.roles).not.toContain(
      "pj_matkul",
    );

    // 3. Aktifkan kembali KOM202 (course-002) -> role pj_matkul harus pulih
    const reactivated = toggleCourseActive(
      deactivated.courses,
      revoked.assignments,
      revoked.users,
      "course-002",
    );
    expect(reactivated.restoredPjCount).toBe(1);
    expect(reactivated.users.find((u) => u.id === "user-003")?.roles).toContain(
      "pj_matkul",
    );
    expect(
      getActiveCoursePjs(reactivated.courses, revoked.assignments).some(
        (a) => a.course_id === "course-002" && a.user_id === "user-003",
      ),
    ).toBe(true);
  });
});

describe("REQ-11 — penugasan PJ-Matkul & sinkronisasi peran pj_matkul", () => {
  it("menugaskan PJ baru secara otomatis menambahkan peran pj_matkul", () => {
    const res = assignCoursePj(MOCK_COURSES, MOCK_COURSE_PJS, MOCK_ROLE_USERS, {
      courseId: "course-001",
      userId: "user-006",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.addedPjRole).toBe(true);
    expect(res.users.find((u) => u.id === "user-006")?.roles).toContain(
      "pj_matkul",
    );
  });

  it("menolak penugasan PJ duplikat dengan pesan REQ-11", () => {
    const res = assignCoursePj(MOCK_COURSES, MOCK_COURSE_PJS, MOCK_ROLE_USERS, {
      courseId: "course-001",
      userId: "user-002",
    });
    expect(res).toEqual({ ok: false, error: MSG_PJ_DUPLICATE });
  });

  it("menolak penugasan pada mata kuliah nonaktif dan mahasiswa nonaktif", () => {
    const inactiveCourse = assignCoursePj(
      MOCK_COURSES,
      MOCK_COURSE_PJS,
      MOCK_ROLE_USERS,
      { courseId: "course-004", userId: "user-006" },
    );
    expect(inactiveCourse).toEqual({
      ok: false,
      error: MSG_PJ_INACTIVE_COURSE,
    });

    const inactiveUser = assignCoursePj(
      MOCK_COURSES,
      MOCK_COURSE_PJS,
      MOCK_ROLE_USERS,
      { courseId: "course-001", userId: "user-005" },
    );
    expect(inactiveUser).toEqual({ ok: false, error: MSG_PJ_INACTIVE_USER });
  });

  it("mencabut penugasan PJ terakhir otomatis menghapus peran pj_matkul", () => {
    // user-003 punya 2 penugasan aktif (course-002 dan course-003)
    const first = revokeCoursePj(
      MOCK_COURSES,
      MOCK_COURSE_PJS,
      MOCK_ROLE_USERS,
      {
        courseId: "course-002",
        userId: "user-003",
      },
    );
    expect(first.removedPjRole).toBe(false);
    expect(first.users.find((u) => u.id === "user-003")?.roles).toContain(
      "pj_matkul",
    );

    const second = revokeCoursePj(
      MOCK_COURSES,
      first.assignments,
      first.users,
      {
        courseId: "course-003",
        userId: "user-003",
      },
    );
    expect(second.removedPjRole).toBe(true);
    expect(second.users.find((u) => u.id === "user-003")?.roles).not.toContain(
      "pj_matkul",
    );
    // Peran kumulatif lain (curator) tetap utuh
    expect(second.users.find((u) => u.id === "user-003")?.roles).toContain(
      "curator",
    );
  });

  it("mencabut penugasan PJ aktif terakhir tetap menghapus peran pj_matkul meski ada histori matkul nonaktif", () => {
    // user-002 punya 1 penugasan aktif (course-001) + 1 histori nonaktif (course-004)
    const res = revokeCoursePj(MOCK_COURSES, MOCK_COURSE_PJS, MOCK_ROLE_USERS, {
      courseId: "course-001",
      userId: "user-002",
    });
    expect(res.removedPjRole).toBe(true);
    expect(res.users.find((u) => u.id === "user-002")?.roles).not.toContain(
      "pj_matkul",
    );
    // Histori assignment di matkul nonaktif tetap tersimpan
    expect(
      res.assignments.some(
        (a) => a.course_id === "course-004" && a.user_id === "user-002",
      ),
    ).toBe(true);
  });

  it("mengabaikan pencabutan assignment yang tidak ditemukan tanpa menghapus peran pj_matkul yang sah", () => {
    const res = revokeCoursePj(MOCK_COURSES, MOCK_COURSE_PJS, MOCK_ROLE_USERS, {
      courseId: "course-999",
      userId: "user-003",
    });
    expect(res.removedPjRole).toBe(false);
    expect(res.assignments).toHaveLength(MOCK_COURSE_PJS.length);
    expect(res.users.find((u) => u.id === "user-003")?.roles).toContain(
      "pj_matkul",
    );
  });
});

describe("REQ-44 — manajemen peran kumulatif & guard admin terakhir", () => {
  it("mendukung peran kumulatif dan menolak peran duplikat", () => {
    const granted = addUserRole(MOCK_ROLE_USERS, {
      userId: "user-004",
      role: "admin",
    });
    expect(granted.ok).toBe(true);
    if (!granted.ok) return;
    expect(granted.users.find((u) => u.id === "user-004")?.roles).toEqual([
      "curator",
      "admin",
    ]);

    const dup = addUserRole(granted.users, {
      userId: "user-004",
      role: "curator",
    });
    expect(dup).toEqual({ ok: false, error: MSG_ROLE_DUPLICATE });

    const inactive = addUserRole(MOCK_ROLE_USERS, {
      userId: "user-005",
      role: "curator",
    });
    expect(inactive).toEqual({ ok: false, error: MSG_ROLE_INACTIVE_USER });
  });

  it("menolak pencabutan peran admin terakhir dengan pesan REQ-44", () => {
    // Awalnya ada 2 admin (user-001, user-002)
    const first = revokeUserRole(MOCK_ROLE_USERS, MOCK_COURSE_PJS, {
      userId: "user-002",
      role: "admin",
    });
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    // Sekarang tinggal 1 admin (user-001) — pencabutan harus ditolak
    const second = revokeUserRole(first.users, first.assignments, {
      userId: "user-001",
      role: "admin",
    });
    expect(second).toEqual({ ok: false, error: MSG_LAST_ADMIN });
  });

  it("menolak pencabutan satu-satunya admin aktif meski ada admin lain berstatus nonaktif", () => {
    const withInactiveAdmin = MOCK_ROLE_USERS.map((u) =>
      u.id === "user-002" ? { ...u, is_active: false } : u,
    );
    const res = revokeUserRole(withInactiveAdmin, MOCK_COURSE_PJS, {
      userId: "user-001",
      role: "admin",
    });
    expect(res).toEqual({ ok: false, error: MSG_LAST_ADMIN });
  });

  it("mencabut peran pj_matkul ikut menghapus seluruh course_pj milik pengguna", () => {
    const res = revokeUserRole(MOCK_ROLE_USERS, MOCK_COURSE_PJS, {
      userId: "user-003",
      role: "pj_matkul",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.removedAssignmentsCount).toBe(2);
    expect(res.assignments.some((a) => a.user_id === "user-003")).toBe(false);
    expect(res.users.find((u) => u.id === "user-003")?.roles).toEqual([
      "curator",
    ]);
  });
});
