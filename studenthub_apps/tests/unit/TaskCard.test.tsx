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

  it("menampilkan indikator selesai untuk T3", () => {
    renderCard(completed);
    expect(screen.getByText("Selesai", { selector: "strong" })).toBeTruthy();
    expect(screen.queryByText("Belum selesai")).toBeNull();
  });

  it("menampilkan tenggat T1 yang lewat dan tetap menyediakan aksi penyelesaian", () => {
    renderCard(overdue);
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
