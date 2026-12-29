// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CoursesClient } from "@/components/features/admin/CoursesClient";
import {
  MOCK_COURSE_PJS,
  MOCK_COURSES,
  MOCK_ROLE_USERS,
} from "@/lib/fixtures/courses-roles";
import {
  MSG_COURSE_DUPLICATE,
  MSG_PJ_DUPLICATE,
} from "@/lib/validators/courses-roles";

afterEach(cleanup);

function renderCourses() {
  return render(
    <CoursesClient
      initialCourses={MOCK_COURSES}
      initialUsers={MOCK_ROLE_USERS}
      initialAssignments={MOCK_COURSE_PJS}
    />,
  );
}

describe("CoursesClient — mock /admin/courses", () => {
  it("menampilkan daftar mata kuliah dan hanya PJ untuk mata kuliah aktif", () => {
    renderCourses();
    expect(screen.getAllByText("KOM201").length).toBeGreaterThan(0);
    expect(screen.getAllByText("MAT102").length).toBeGreaterThan(0);
    // Hanya 3 penugasan aktif (penugasan MAT102 tidak tampil di tombol Cabut PJ)
    expect(
      screen.queryByRole("button", {
        name: "Cabut PJ J0404269002 dari MAT102",
      }),
    ).toBeNull();
    expect(
      screen.getAllByRole("button", {
        name: "Cabut PJ J0404269002 dari KOM201",
      }).length,
    ).toBeGreaterThan(0);
  });

  it("menolak mata kuliah duplikat (code, semester) pada form tambah", () => {
    renderCourses();
    fireEvent.click(
      screen.getByRole("button", { name: "+ Tambah Mata Kuliah" }),
    );
    fireEvent.change(screen.getByLabelText("Kode Mata Kuliah"), {
      target: { value: "kom201" },
    });
    fireEvent.change(screen.getByLabelText("Nama Mata Kuliah"), {
      target: { value: "Basis Data" },
    });
    fireEvent.change(screen.getByLabelText("Semester"), {
      target: { value: "2026-2027-genap" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Mata Kuliah" }));

    expect(screen.getAllByText(MSG_COURSE_DUPLICATE).length).toBeGreaterThan(0);
  });

  it("menolak penugasan PJ duplikat di dialog Tugaskan PJ-Matkul", () => {
    renderCourses();
    fireEvent.click(
      screen.getByRole("button", { name: "+ Tugaskan PJ-Matkul" }),
    );
    fireEvent.change(screen.getByLabelText("Mata Kuliah Aktif"), {
      target: { value: "course-001" },
    });
    fireEvent.change(screen.getByLabelText("Mahasiswa Aktif"), {
      target: { value: "user-002" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Penugasan" }));

    expect(screen.getByRole("alert").textContent).toContain(MSG_PJ_DUPLICATE);
  });

  it("menampilkan peringatan saat mencabut penugasan PJ terakhir", () => {
    // Buat skenario user-006 punya 1 penugasan saja
    render(
      <CoursesClient
        initialCourses={MOCK_COURSES}
        initialUsers={MOCK_ROLE_USERS}
        initialAssignments={[
          {
            course_id: "course-001",
            user_id: "user-006",
            assigned_by: "user-001",
            created_at: "2026-12-21T08:00:00Z",
          },
        ]}
      />,
    );

    const revokeButtons = screen.getAllByRole("button", {
      name: "Cabut PJ J0404269006 dari KOM201",
    });
    fireEvent.click(revokeButtons[0]);

    expect(screen.getByRole("alert").textContent).toContain(
      "penugasan PJ terakhir",
    );
  });

  it("menonaktifkan mata kuliah menyembunyikan penugasan PJ-nya dari daftar aktif", () => {
    renderCourses();
    const disableButtons = screen.getAllByRole("button", {
      name: "Nonaktifkan KOM201",
    });
    fireEvent.click(disableButtons[0]);
    fireEvent.click(screen.getByRole("button", { name: "Nonaktifkan" }));

    expect(
      screen.queryByRole("button", {
        name: "Cabut PJ J0404269002 dari KOM201",
      }),
    ).toBeNull();
  });
});
