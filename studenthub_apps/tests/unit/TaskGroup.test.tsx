// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { groupTasks } from "@/lib/utils/group-tasks";
import {
  TASK_FIXTURES,
  TASK_FIXTURE_NOW,
} from "@/components/features/tasks/fixtures";
import { TaskGroup } from "@/components/features/tasks/TaskGroup";
import type { TaskGroupProps } from "@/components/features/tasks/TaskGroup";

afterEach(cleanup);

const groups = groupTasks(TASK_FIXTURES, TASK_FIXTURE_NOW);
const today = groups.find((group) => group.key === "today")!;

function renderToday(
  actionFeedbackByTaskId?: TaskGroupProps["actionFeedbackByTaskId"],
) {
  const onToggleComplete = vi.fn();
  const view = render(
    <TaskGroup
      group={today}
      actionFeedbackByTaskId={actionFeedbackByTaskId}
      onToggleComplete={onToggleComplete}
    />,
  );
  return { onToggleComplete, rerender: view.rerender };
}

function card(id: string) {
  return within(screen.getByRole("article", { name: `Latihan ${id}` }));
}

describe("TaskGroup — render kelompok", () => {
  it.each([
    ["overdue", "Terlambat", 1],
    ["today", "Hari ini", 3],
    ["tomorrow", "Besok", 1],
    ["thisWeek", "Minggu ini", 2],
  ] as const)(
    "memberi nama dan jumlah pada kelompok %s",
    (key, label, count) => {
      const group = groups.find((item) => item.key === key)!;
      render(<TaskGroup group={group} onToggleComplete={vi.fn()} />);
      const name = new RegExp(`^${label}\\s*${count}\\s*tugas$`);
      const section = screen.getByRole("region", { name });
      expect(
        within(section).getByRole("heading", { level: 2, name }),
      ).toBeTruthy();
      expect(section.getAttribute("data-overdue")).toBe(
        String(key === "overdue"),
      );
    },
  );
});

describe("TaskGroup — render tugas", () => {
  it("menampilkan semua kartu T1–T7 sesuai hasil pengelompokan WIB", () => {
    render(
      <>
        {groups.map((group) => (
          <TaskGroup key={group.key} group={group} onToggleComplete={vi.fn()} />
        ))}
      </>,
    );
    const expected = [
      [/^Terlambat/, ["T1"]],
      [/^Hari ini/, ["T4", "T2", "T3"]],
      [/^Besok/, ["T5"]],
      [/^Minggu ini/, ["T6", "T7"]],
    ] as const;
    for (const [name, ids] of expected) {
      const section = screen.getByRole("region", { name });
      const articles = within(section).getAllByRole("article");
      expect(
        articles.map(
          (article) =>
            within(article).getByRole("heading", { level: 3 }).textContent,
        ),
      ).toEqual(ids.map((id) => `Latihan ${id}`));
    }
  });

  it("mempertahankan judul biasa saat getDetailHref tidak diberikan", () => {
    renderToday();
    for (const task of today.tasks) {
      expect(
        card(task.id).queryByRole("link", { name: task.title }),
      ).toBeNull();
    }
  });

  it("meneruskan tujuan per tugas dan membiarkan TaskCard menyaring path", () => {
    render(
      <TaskGroup
        group={today}
        getDetailHref={(task) => {
          if (task.id === "T3") return undefined;
          if (task.id === "T4") return "//example.org/tasks/T4";
          return `/tasks/${task.id}`;
        }}
        onToggleComplete={vi.fn()}
      />,
    );
    const link = card("T2").getByRole("link", { name: "Latihan T2" });
    expect(link.getAttribute("href")).toBe("/tasks/T2");
    for (const id of ["T3", "T4"]) {
      expect(card(id).queryByRole("link")).toBeNull();
    }
  });

  it("menampilkan badge Terlambat hanya pada kartu kelompok overdue", () => {
    const group = groups.find((item) => item.key === "overdue")!;
    render(<TaskGroup group={group} onToggleComplete={vi.fn()} />);
    expect(card("T1").getByText("Terlambat")).toBeTruthy();
    expect(card("T1").queryByText("Belum selesai")).toBeNull();
  });

  it("mempertahankan urutan input meski kartu selesai diberikan lebih dulu", () => {
    const tasks = [...today.tasks].reverse();
    render(
      <TaskGroup group={{ ...today, tasks }} onToggleComplete={vi.fn()} />,
    );
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual(["Latihan T3", "Latihan T2", "Latihan T4"]);
  });

  it("meneruskan status selesai dan belum selesai ke kartu terkait", () => {
    renderToday();
    expect(card("T3").getByText("Selesai")).toBeTruthy();
    for (const id of ["T4", "T2"]) {
      expect(card(id).getByText("Belum selesai")).toBeTruthy();
      expect(card(id).queryByText("Terlambat")).toBeNull();
    }
  });
});

describe("TaskGroup — kelompok kosong", () => {
  it("mempertahankan heading dengan jumlah nol dan pesan kosong tanpa kartu", () => {
    const group = { ...today, tasks: [] };
    render(<TaskGroup group={group} onToggleComplete={vi.fn()} />);
    expect(
      screen.getByRole("heading", { level: 2, name: /^Hari ini\s*0\s*tugas$/ }),
    ).toBeTruthy();
    expect(screen.getByText("Tidak ada tugas di kelompok ini.")).toBeTruthy();
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.queryByRole("list")).toBeNull();
  });
});

describe("TaskGroup — interaksi", () => {
  it.each([
    ["T2", "Tandai Selesai", true],
    ["T3", "Batalkan Selesai", false],
  ] as const)(
    "meneruskan %s dengan aksi %s sekali per klik",
    (id, action, next) => {
      const { onToggleComplete } = renderToday();
      fireEvent.click(
        card(id).getByRole("button", { name: `${action}: Latihan ${id}` }),
      );
      expect(onToggleComplete).toHaveBeenCalledTimes(1);
      expect(onToggleComplete).toHaveBeenCalledWith(id, next);
    },
  );

  it("memblokir hanya T2 saat pending dan tetap menerima klik T4", () => {
    const { onToggleComplete } = renderToday({ T2: { status: "pending" } });
    const pending = card("T2").getByRole("button");
    expect(pending.matches(":disabled")).toBe(true);
    expect(card("T2").getByRole("status").textContent).toBe(
      "Memproses perubahan status…",
    );
    fireEvent.click(pending);
    expect(onToggleComplete).not.toHaveBeenCalled();
    for (const id of ["T4", "T3"]) {
      expect(card(id).getByRole("button").matches(":disabled")).toBe(false);
      expect(card(id).getByRole("status").textContent).toBe("");
    }
    fireEvent.click(card("T4").getByRole("button"));
    expect(onToggleComplete).toHaveBeenCalledTimes(1);
    expect(onToggleComplete).toHaveBeenCalledWith("T4", true);
  });

  it("mengisolasi sukses T3 dan error T2 pada kartu masing-masing", () => {
    renderToday({
      T2: { status: "error" },
      T3: { status: "success", isCompleted: true },
    });
    expect(card("T3").getByRole("status").textContent).toBe(
      "Tugas berhasil ditandai selesai.",
    );
    expect(card("T2").getByRole("alert").textContent).toBe(
      "Gagal mengubah status tugas. Silakan coba lagi.",
    );
    expect(card("T2").getByRole("status").textContent).toBe("");
    expect(card("T3").getByRole("alert").textContent).toBe("");
    expect(card("T4").getByRole("status").textContent).toBe("");
    expect(card("T4").getByRole("alert").textContent).toBe("");
  });

  it("memperbarui aksi dan menghapus pending ketika parent mengirim props baru", () => {
    const { rerender, onToggleComplete } = renderToday({
      T2: { status: "pending" },
    });
    expect(card("T2").getByRole("button").matches(":disabled")).toBe(true);
    const tasks = today.tasks.map((task) =>
      task.id === "T2" ? { ...task, isCompleted: true } : task,
    );
    rerender(
      <TaskGroup
        group={{ ...today, tasks }}
        onToggleComplete={onToggleComplete}
      />,
    );
    const button = card("T2").getByRole("button", {
      name: "Batalkan Selesai: Latihan T2",
    });
    expect(button.matches(":disabled")).toBe(false);
    expect(card("T2").getByRole("status").textContent).toBe("");
    fireEvent.click(button);
    expect(onToggleComplete.mock.calls).toEqual([["T2", false]]);
  });
});

describe("TaskGroup — aksesibilitas", () => {
  it("menghubungkan setiap item daftar utama dengan artikel, judul, dan aksi yang unik", () => {
    renderToday();
    const section = screen.getByRole("region", { name: /^Hari ini/ });
    const list = within(section).getByRole("list", { name: "" });
    const items = within(list)
      .getAllByRole("listitem")
      .filter((item) => item.parentElement === list);
    expect(items).toHaveLength(3);
    today.tasks.forEach((task, index) => {
      const article = within(items[index]).getByRole("article", {
        name: task.title,
      });
      const action = task.isCompleted ? "Batalkan Selesai" : "Tandai Selesai";
      expect(
        within(article).getByRole("heading", { level: 3, name: task.title }),
      ).toBeTruthy();
      expect(
        within(article).getByRole("button", {
          name: `${action}: ${task.title}`,
        }),
      ).toBeTruthy();
    });
  });
});
