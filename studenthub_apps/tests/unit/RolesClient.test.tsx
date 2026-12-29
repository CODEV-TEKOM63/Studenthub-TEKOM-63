// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RolesClient } from "@/components/features/admin/RolesClient";
import { MOCK_COURSE_PJS, MOCK_ROLE_USERS } from "@/lib/fixtures/courses-roles";
import {
  MSG_LAST_ADMIN,
  MSG_ROLE_DUPLICATE,
} from "@/lib/validators/courses-roles";

afterEach(cleanup);

describe("RolesClient — mock /admin/roles", () => {
  it("menambahkan peran kumulatif dan menolak peran duplikat", () => {
    render(
      <RolesClient
        initialUsers={MOCK_ROLE_USERS}
        initialAssignments={MOCK_COURSE_PJS}
      />,
    );

    const addButtons = screen.getAllByRole("button", {
      name: "Tambah peran untuk J0404269004",
    });
    fireEvent.click(addButtons[0]);

    // Coba tambah peran yang sudah dimiliki (curator)
    fireEvent.change(screen.getByLabelText("Peran"), {
      target: { value: "curator" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Tambah Peran" }));
    expect(screen.getByRole("alert").textContent).toContain(MSG_ROLE_DUPLICATE);

    // Tambah peran baru (admin) → berhasil
    fireEvent.change(screen.getByLabelText("Peran"), {
      target: { value: "admin" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Tambah Peran" }));
    expect(screen.getByRole("status").textContent).toContain(
      "Peran Admin berhasil ditambahkan",
    );
  });

  it("menampilkan peringatan dan menonaktifkan tombol saat mencabut peran admin terakhir", () => {
    const singleAdminUsers = MOCK_ROLE_USERS.filter((u) => u.id !== "user-002");
    render(
      <RolesClient
        initialUsers={singleAdminUsers}
        initialAssignments={MOCK_COURSE_PJS}
      />,
    );

    const revokeButtons = screen.getAllByRole("button", {
      name: "Cabut peran Admin dari J0404269001",
    });
    fireEvent.click(revokeButtons[0]);

    expect(screen.getByRole("alert").textContent).toContain(MSG_LAST_ADMIN);
    expect(
      screen
        .getByRole("button", { name: "Cabut Peran" })
        .hasAttribute("disabled"),
    ).toBe(true);
  });

  it("menampilkan peringatan cascade saat mencabut peran PJ-Matkul", () => {
    render(
      <RolesClient
        initialUsers={MOCK_ROLE_USERS}
        initialAssignments={MOCK_COURSE_PJS}
      />,
    );

    const revokeButtons = screen.getAllByRole("button", {
      name: "Cabut peran PJ-Matkul dari J0404269003",
    });
    fireEvent.click(revokeButtons[0]);

    expect(screen.getByRole("alert").textContent).toContain(
      "menghapus seluruh penugasan mata kuliah",
    );
    fireEvent.click(screen.getByRole("button", { name: "Cabut Peran" }));

    expect(screen.getByRole("status").textContent).toContain(
      "2 penugasan mata kuliah",
    );
  });
});
