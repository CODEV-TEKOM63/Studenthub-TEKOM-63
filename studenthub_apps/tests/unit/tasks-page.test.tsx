// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Activity } from "react";
import TasksPage, { metadata as listMetadata } from "@/app/(user)/tasks/page";
import Detail, {
  generateStaticParams,
  metadata as detailMetadata,
} from "@/app/(user)/tasks/[id]/page";
import * as mock from "@/components/features/tasks/mock-tasks";
import Loading from "@/app/(user)/tasks/loading";
import TasksError from "@/app/(user)/tasks/error";
import { TaskEntry } from "@/components/features/tasks/TaskEntry";
import { TaskSession } from "@/components/features/tasks/TaskSession";
import { TaskList } from "@/components/features/tasks/TaskList";
import { referenceTime } from "@/components/features/tasks/mock-tasks";

afterEach(cleanup);
afterEach(() => {
  vi.restoreAllMocks();
});
const detail = (id: string) => Detail({ params: Promise.resolve({ id }) });
const filter = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
const toggle = (name: RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));

it("lists eligible deadlines in order and links each card to a public detail", () => {
  render(
    <TaskSession>
      <TasksPage />
    </TaskSession>,
  );
  const paths = screen
    .getAllByRole("link")
    .map((a) => a.getAttribute("href"))
    .filter((h) => h?.startsWith("/tasks/"));
  expect(paths).toEqual([
    "/tasks/sim-1",
    "/tasks/dat-1",
    "/tasks/jar-1",
    "/tasks/dat-2",
  ]);
  expect(screen.getAllByText(/Terlambat/)).toHaveLength(1);
});

it("combines filters, updates count and focus, resets and undoes completion", () => {
  render(
    <TaskSession>
      <TasksPage />
    </TaskSession>,
  );
  filter("Mata kuliah", "DAT-02");
  screen.getByText("2 tugas");
  filter("Status penyelesaian", "incomplete");
  screen.getByText("1 tugas");
  toggle(/Tandai Selesai: Laporan/);
  expect(document.activeElement).toBe(screen.getByText("0 tugas"));
  screen.getByText(/Tidak ada tugas yang sesuai/);
  toggle(/Atur ulang/);
  screen.getByText("4 tugas");
  filter("Status penyelesaian", "completed");
  screen.getByText("2 tugas");
  toggle(/Batalkan Selesai: Laporan/);
  screen.getByText("1 tugas");
  expect(screen.queryByText(/Laporan/)).toBeNull();
});

it("keeps completion in the tasks layout across list and detail views", async () => {
  const view = render(
    <TaskSession>
      <TasksPage />
    </TaskSession>,
  );
  toggle(/Tandai Selesai: Model/);
  screen.getByText("Tugas berhasil ditandai selesai.");
  view.rerender(<TaskSession>{await detail("sim-1")}</TaskSession>);
  screen.getByText("Model antrean kantin");
  screen.getByText("Praktikum Simulasi");
  screen.getByText("SIM-01");
  screen.getByText(/Bandingkan waktu tunggu/);
  screen.getByText(/26 Desember 2026.*WIB/);
  expect(
    screen.getByRole("link", { name: /panduan/ }).getAttribute("rel"),
  ).toBe("noopener noreferrer");
  expect(
    screen.getByRole("link", { name: /Kembali/ }).getAttribute("href"),
  ).toBe("/tasks");
  toggle(/Batalkan Selesai/);
  view.rerender(
    <TaskSession>
      <TasksPage />
    </TaskSession>,
  );
  screen.getByRole("button", { name: /Tandai Selesai: Model/ });
});

it("sets distinct generic page titles", () => {
  expect(listMetadata.title).toBe("Daftar Tugas");
  expect(detailMetadata.title).toBe("Detail Tugas");
});

it("projects only card fields including a minimal course", () => {
  const task = mock.listedTasks[0];
  const course = { ...task.course, semester: "test" };
  const { id, title, dueAt, isCompleted, links } = task;
  expect(mock.toTaskCardData({ ...task, course })).toStrictEqual({
    id,
    title,
    dueAt,
    isCompleted,
    links,
    course: task.course,
  });
});

function renderEntry(dueAt: string, now = referenceTime) {
  const task = { ...mock.listedTasks[0], dueAt, isCompleted: false };
  render(
    <TaskSession>
      <TaskEntry task={task} now={now} />
    </TaskSession>,
  );
}

it("shows the card fallback without marking an invalid deadline overdue", () => {
  renderEntry("2026-02-30T10:00:00+07:00");
  screen.getByText(/Tidak tersedia/);
  expect(screen.queryByText(/Terlambat/)).toBeNull();
});

it.each([
  ["2026-12-29T02:59:59Z", true],
  ["2026-12-29T03:00:01Z", false],
] as const)("checks overdue status for %s", (dueAt, overdue) => {
  renderEntry(dueAt);
  expect(screen.queryByText(/Terlambat/) !== null).toBe(overdue);
  expect(screen.queryByText(/Tidak tersedia/)).toBeNull();
});

it("still rejects an invalid reference time for a valid deadline", () => {
  expect(() => renderEntry(referenceTime, "invalid")).toThrow(RangeError);
});

it("treats the exact deadline as on time", () => {
  const task = mock.listedTasks[0];
  render(
    <TaskSession>
      <TaskList tasks={[task]} now={task.dueAt} />
    </TaskSession>,
  );
  expect(screen.queryByText(/Terlambat/)).toBeNull();
});

it.each([null, "", "  "])(
  "handles description %s and filtered links",
  async (description) => {
    vi.spyOn(mock, "findTask").mockReturnValue({
      ...mock.listedTasks[0],
      description,
      links: ["javascript:alert(1)", "data:text/html,unsafe", "bad"],
    });
    render(<TaskSession>{await detail("sim-1")}</TaskSession>);
    screen.getByText("Tidak ada deskripsi tugas.");
    screen.getByText("Tidak ada tautan atau lampiran.");
    expect(screen.queryByRole("list", { name: "Tautan tugas" })).toBeNull();
  },
);

it("clears action feedback when a cached list becomes visible again", () => {
  const view = (mode: "visible" | "hidden") => (
    <TaskSession>
      <Activity mode={mode}>
        <TasksPage />
      </Activity>
    </TaskSession>
  );
  const result = render(view("visible"));
  toggle(/Tandai Selesai: Model/);
  screen.getByText("Tugas berhasil ditandai selesai.");
  result.rerender(view("hidden"));
  result.rerender(view("visible"));
  screen.getByRole("button", { name: /Batalkan Selesai: Model/ });
  expect(screen.queryByText(/berhasil/)).toBeNull();
});

it("shows missing links explicitly", async () => {
  render(<TaskSession>{await detail("dat-1")}</TaskSession>);
  screen.getByText("Tidak ada tautan atau lampiran.");
});

it.each(["jar-2", "sim-0", "unknown", "__proto__"])(
  "rejects %s from detail and static params",
  async (id) => {
    expect(generateStaticParams()).not.toContainEqual({ id });
    await expect(detail(id)).rejects.toThrow(/404/);
  },
);

it("uses a list-specific empty message", () => {
  render(
    <TaskSession>
      <TaskList tasks={[]} now={referenceTime} />
    </TaskSession>,
  );
  screen.getByText("Belum ada tugas yang tersedia.");
  expect(screen.queryByRole("combobox")).toBeNull();
});

it("shows loading and delegates retry to the route boundary", () => {
  const retry = vi.fn();
  const view = render(<Loading />);
  expect(screen.getByRole("status").textContent).toContain("Memuat tugas");
  view.rerender(<TasksError retry={retry} />);
  screen.getByRole("alert");
  toggle(/Coba Lagi/);
  expect(retry).toHaveBeenCalledTimes(1);
});
