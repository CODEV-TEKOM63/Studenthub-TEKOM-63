// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TASK_FIXTURES } from "@/components/features/tasks/fixtures";
import { TaskCard } from "@/components/features/tasks/TaskCard";
import type {
  TaskActionFeedback,
  TaskCardData,
} from "@/components/features/tasks/presentation";

afterEach(cleanup);

const [overdue, incomplete, completed] = TASK_FIXTURES;

function renderCard(task: TaskCardData, actionFeedback?: TaskActionFeedback) {
  const onToggleComplete = vi.fn();
  const view = render(
    <TaskCard
      task={task}
      actionFeedback={actionFeedback}
      onToggleComplete={onToggleComplete}
    />,
  );
  return { onToggleComplete, rerender: view.rerender };
}

describe("TaskCard — informasi tugas", () => {
  it("menampilkan judul, mata kuliah, dan status belum selesai", () => {
    renderCard(incomplete);
    expect(
      screen.getByRole("heading", { name: "Latihan T2", level: 3 }),
    ).toBeTruthy();
    expect(screen.getByText("SIM-01")).toBeTruthy();
    expect(screen.getByText("Praktikum Simulasi")).toBeTruthy();
    expect(screen.getByText("Belum selesai")).toBeTruthy();
  });

  it("menampilkan hanya Terlambat pada kartu mandiri saat isOverdue aktif", () => {
    render(<TaskCard task={overdue} isOverdue onToggleComplete={vi.fn()} />);
    expect(screen.getByText("Terlambat", { selector: "strong" })).toBeTruthy();
    expect(screen.queryByText("Belum selesai")).toBeNull();
    expect(screen.queryByText("Selesai", { selector: "strong" })).toBeNull();
  });

  it("memprioritaskan Selesai meskipun isOverdue aktif", () => {
    render(<TaskCard task={completed} isOverdue onToggleComplete={vi.fn()} />);
    expect(screen.getByText("Selesai", { selector: "strong" })).toBeTruthy();
    expect(screen.queryByText("Terlambat")).toBeNull();
    expect(screen.queryByText("Belum selesai")).toBeNull();
  });

  it("menampilkan indikator selesai untuk T3", () => {
    renderCard(completed);
    expect(screen.getByText("Selesai", { selector: "strong" })).toBeTruthy();
    expect(screen.queryByText("Belum selesai")).toBeNull();
  });

  it("menampilkan tenggat T1 yang lewat dan tetap menyediakan aksi penyelesaian", () => {
    renderCard(overdue);
    expect(screen.getByText("Belum selesai")).toBeTruthy();
    expect(screen.queryByText("Terlambat")).toBeNull();
    expect(screen.getByText(/23 Desember 2026.*19[.:]00 WIB/)).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Tandai Selesai: Latihan T1" }),
    ).toBeTruthy();
  });

  it("mengubah UTC ke tanggal berikutnya di WIB dan mempertahankan datetime asli", () => {
    const dueAt = "2026-12-24T17:00:00Z";
    renderCard({ ...incomplete, dueAt });
    const time = screen.getByRole("time");
    expect(time.textContent).toMatch(/25 Desember 2026.*00[.:]00 WIB/);
    expect(time.getAttribute("datetime")).toBe(dueAt);
  });

  it.each(["2026-02-30T10:00:00Z", "2026-12-24T10:00:00"])(
    "menampilkan fallback untuk tenggat %s",
    (dueAt) => {
      renderCard({ ...incomplete, dueAt });
      expect(screen.getByText(/Tidak tersedia/)).toBeTruthy();
      expect(screen.queryByRole("time")).toBeNull();
    },
  );
});

describe("TaskCard — navigasi detail", () => {
  it("mempertahankan judul biasa tanpa detailHref", () => {
    renderCard(overdue);
    const heading = screen.getByRole("heading", {
      level: 3,
      name: overdue.title,
    });
    expect(heading.textContent).toBe(overdue.title);
    expect(screen.queryByRole("link")).toBeNull();
  });

  it.each([
    "/tasks/T2",
    "/tasks/123",
    "/tasks/lab_2-akhir",
    "/tasks/123e4567-e89b-12d3-a456-426614174000",
  ])(
    "menautkan hanya judul h3 ke %s dengan target sentuh minimum",
    (detailHref) => {
      render(
        <TaskCard
          task={incomplete}
          detailHref={detailHref}
          onToggleComplete={vi.fn()}
        />,
      );
      const heading = screen.getByRole("heading", {
        level: 3,
        name: incomplete.title,
      });
      const link = screen.getByRole("link", { name: incomplete.title });
      expect(heading.contains(link)).toBe(true);
      expect(link.getAttribute("href")).toBe(detailHref);
      expect(link.classList.contains("min-h-11")).toBe(true);
      expect(link.classList.contains("min-w-11")).toBe(true);
      expect(link.contains(screen.getByRole("button"))).toBe(false);
    },
  );

  it.each([
    "",
    "https://example.org/tasks/T1",
    "//example.org/tasks/T1",
    "javascript:alert(1)",
    "data:text/html,example",
    "tasks/T1",
    "/today/T1",
    "/tasks",
    "/tasks/",
    "/tasks/ ",
    "/tasks/.",
    "/tasks/..",
    "/tasks/../T1",
    "/tasks/T1/",
    "/tasks/T1/edit",
    "/tasks/T1\\edit",
    "/tasks/%2e%2e",
    "/tasks/T1%2Fedit",
    "/tasks/T1%5cedit",
    "/tasks/T1%252fedit",
    "/tasks/T1?next=//example.org",
    "/tasks/T1#detail",
    "/tasks/T1\n",
  ])("menolak detailHref %j dan tetap menampilkan judul", (detailHref) => {
    render(
      <TaskCard
        task={overdue}
        detailHref={detailHref}
        onToggleComplete={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("heading", { level: 3, name: overdue.title })
        .textContent,
    ).toBe(overdue.title);
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("memisahkan aksi penyelesaian dari detail dan tautan eksternal", () => {
    const onToggleComplete = vi.fn();
    render(
      <TaskCard
        task={incomplete}
        detailHref="/tasks/T2"
        onToggleComplete={onToggleComplete}
      />,
    );
    const detail = screen.getByRole("link", { name: incomplete.title });
    const external = screen
      .getAllByRole("link")
      .filter((link) => link !== detail);
    expect(external.map((link) => link.getAttribute("href"))).toEqual(
      incomplete.links,
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: `Tandai Selesai: ${incomplete.title}`,
      }),
    );
    expect(onToggleComplete.mock.calls).toEqual([[incomplete.id, true]]);
    expect(detail.getAttribute("href")).toBe("/tasks/T2");
  });
});

describe("TaskCard — interaksi dan feedback", () => {
  it.each([
    [incomplete, "Tandai Selesai", true],
    [completed, "Batalkan Selesai", false],
  ] as const)(
    "meneruskan aksi %s sekali dan menunggu props baru",
    (task, label, next) => {
      const { onToggleComplete, rerender } = renderCard(task);
      const button = screen.getByRole("button", {
        name: `${label}: ${task.title}`,
      });
      fireEvent.click(button);
      expect(onToggleComplete).toHaveBeenCalledTimes(1);
      expect(onToggleComplete).toHaveBeenCalledWith(task.id, next);
      expect(
        screen.getByRole("button", { name: `${label}: ${task.title}` }),
      ).toBe(button);
      expect(screen.getByRole("status").textContent).toBe("");
      rerender(
        <TaskCard
          task={{ ...task, isCompleted: next }}
          onToggleComplete={onToggleComplete}
        />,
      );
      expect(screen.getByRole("button").textContent).toBe(
        next ? "Batalkan Selesai" : "Tandai Selesai",
      );
    },
  );

  it("memblokir klik berulang saat pending dan mengizinkan retry setelah error", () => {
    const { onToggleComplete, rerender } = renderCard(incomplete, {
      status: "pending",
    });
    const button = screen.getByRole("button");
    expect(button.hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("status").textContent).toBe(
      "Memproses perubahan status…",
    );
    fireEvent.click(button);
    fireEvent.click(button);
    expect(onToggleComplete).not.toHaveBeenCalled();
    rerender(
      <TaskCard
        task={incomplete}
        actionFeedback={{ status: "error" }}
        onToggleComplete={onToggleComplete}
      />,
    );
    expect(screen.getByRole("alert").textContent).toBe(
      "Gagal mengubah status tugas. Silakan coba lagi.",
    );
    expect(screen.getByRole("status").textContent).toBe("");
    const retry = screen.getByRole("button");
    expect(retry.hasAttribute("disabled")).toBe(false);
    fireEvent.click(retry);
    expect(onToggleComplete).toHaveBeenCalledTimes(1);
    expect(onToggleComplete).toHaveBeenCalledWith("T2", true);
  });

  it.each([
    [true, "Tugas berhasil ditandai selesai."],
    [false, "Status selesai berhasil dibatalkan."],
  ] as const)(
    "mengumumkan hasil sukses isCompleted=%s",
    (isCompleted, message) => {
      renderCard(
        { ...incomplete, isCompleted },
        { status: "success", isCompleted },
      );
      expect(screen.getByRole("status").textContent).toBe(message);
      expect(screen.getByRole("alert").textContent).toBe("");
    },
  );
});

describe("TaskCard — keamanan tautan", () => {
  it("menampilkan URL HTTP(S) unik dengan perlindungan tab baru", () => {
    const http = "http://example.org/panduan";
    const https = "https://example.com/lampiran";
    renderCard({
      ...incomplete,
      links: [http, https, http, "https://EXAMPLE.COM/lampiran"],
    });
    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      http,
      https,
    ]);
    for (const link of links) {
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")?.split(/\s+/)).toEqual(
        expect.arrayContaining(["noopener", "noreferrer"]),
      );
    }
  });

  it("menyaring URL rusak, relatif, dan skema selain HTTP(S) dari daftar campuran", () => {
    const safe = "https://example.com/panduan";
    renderCard({
      ...incomplete,
      links: [
        "javascript:alert(1)",
        "data:text/plain,test",
        "ftp://example.org",
        "/file",
        "//example.org",
        "https://",
        safe,
      ],
    });
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link").getAttribute("href")).toBe(safe);
  });

  it.each([[], ["javascript:alert(1)"]].map((links) => ({ links })))(
    "menyembunyikan daftar jika tidak ada URL aman ($links)",
    ({ links }) => {
      renderCard({ ...overdue, links });
      expect(screen.queryByRole("list", { name: "Tautan tugas" })).toBeNull();
      expect(screen.queryByRole("link")).toBeNull();
    },
  );
});

describe("TaskCard — aksesibilitas", () => {
  it("memberi nama artikel dan tombol sesuai judul masing-masing tugas", () => {
    renderCard(incomplete);
    renderCard(completed);
    for (const task of [incomplete, completed]) {
      const action = task.isCompleted ? "Batalkan Selesai" : "Tandai Selesai";
      const article = screen.getByRole("article", { name: task.title });
      const button = screen.getByRole("button", {
        name: `${action}: ${task.title}`,
      });
      expect(article.contains(button)).toBe(true);
    }
  });

  it("mempertahankan nama aksi dan status aksesibel selama pending", () => {
    renderCard(completed, { status: "pending" });
    const button = screen.getByRole("button", {
      name: "Batalkan Selesai: Latihan T3",
    });
    expect(button.matches(":disabled")).toBe(true);
    expect(screen.getByRole("status").textContent).toBe(
      "Memproses perubahan status…",
    );
    expect(screen.getByRole("alert").textContent).toBe("");
  });
});
