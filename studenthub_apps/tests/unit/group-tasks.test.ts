import { describe, expect, it } from "vitest";
import {
  TASK_FIXTURES,
  TASK_FIXTURE_NOW,
} from "@/components/features/tasks/fixtures";
import type { TaskCardData } from "@/components/features/tasks/presentation";
import { groupTasks } from "@/lib/utils/group-tasks";

function task(id: string, dueAt: string, isCompleted = false): TaskCardData {
  return { ...TASK_FIXTURES[0], id, dueAt, isCompleted };
}

function groupsOf(tasks: readonly TaskCardData[], now = TASK_FIXTURE_NOW) {
  return groupTasks(tasks, now).map(({ key, tasks }) => ({
    key,
    ids: tasks.map(({ id }) => id),
  }));
}

describe("groupTasks — REQ-18 dan S1-RAS-1", () => {
  it("mengelompokkan fixture T1–T7 dalam urutan tampilan", () => {
    expect(groupsOf(TASK_FIXTURES)).toEqual([
      { key: "overdue", ids: ["T1"] },
      { key: "today", ids: ["T4", "T2", "T3"] },
      { key: "tomorrow", ids: ["T5"] },
      { key: "thisWeek", ids: ["T6", "T7"] },
    ]);
  });

  it("mempertahankan empat bagian untuk input kosong", () => {
    expect(groupsOf([])).toEqual([
      { key: "overdue", ids: [] },
      { key: "today", ids: [] },
      { key: "tomorrow", ids: [] },
      { key: "thisWeek", ids: [] },
    ]);
  });

  it("mengurutkan berdasarkan status lalu waktu aktual dalam setiap status", () => {
    const tasks = [
      task("A", "2026-12-24T13:00:00+07:00", true),
      task("B", "2026-12-24T16:00:00+07:00"),
      task("C", "2026-12-24T08:00:00Z"),
      task("D", "2026-12-24T11:00:00+07:00", true),
    ];
    expect(groupsOf(tasks)[1]).toEqual({
      key: "today",
      ids: ["C", "B", "D", "A"],
    });
  });

  it("memakai ID menaik saat status dan instan sama, terlepas dari urutan input", () => {
    const a = task("A", "2026-12-24T16:00:00+07:00");
    const b = task("B", "2026-12-24T09:00:00Z");
    for (const input of [
      [b, a],
      [a, b],
    ]) {
      expect(groupsOf(input)[1].ids).toEqual(["A", "B"]);
    }
  });

  it("menghitung ulang posisi dan keanggotaan setelah perubahan completion", () => {
    const updated = TASK_FIXTURES.map((item) =>
      item.id === "T1" || item.id === "T4"
        ? { ...item, isCompleted: true }
        : item,
    );
    expect(groupsOf(updated)).toEqual([
      { key: "overdue", ids: [] },
      { key: "today", ids: ["T2", "T3", "T4"] },
      { key: "tomorrow", ids: ["T5"] },
      { key: "thisWeek", ids: ["T6", "T7"] },
    ]);
  });

  it("menerima input beku tanpa mengubah data atau urutan asli", () => {
    const input = structuredClone(TASK_FIXTURES);
    const before = structuredClone(input);
    for (const item of input) {
      Object.freeze(item.course);
      Object.freeze(item.links);
      Object.freeze(item);
    }
    Object.freeze(input);
    expect(groupsOf(input)[1].ids).toEqual(["T4", "T2", "T3"]);
    expect(input).toEqual(before);
  });

  it("membedakan satu detik sebelum, tepat pada, dan setelah now WIB", () => {
    // Prioritas overdue pada H0 mengikuti keputusan sementara di AGENTS.md.
    const tasks = [
      task("lewat", "2026-12-24T09:59:59+07:00"),
      task("tepat", "2026-12-24T03:00:00Z"),
      task("nanti", "2026-12-24T10:00:01+07:00"),
      task("selesai", "2026-12-24T09:59:59+07:00", true),
      task("kemarin", "2026-12-23T23:59:59+07:00", true),
    ];
    expect(groupsOf(tasks)).toEqual([
      { key: "overdue", ids: ["lewat"] },
      { key: "today", ids: ["tepat", "nanti", "selesai"] },
      { key: "tomorrow", ids: [] },
      { key: "thisWeek", ids: [] },
    ]);
  });

  it("menerapkan jendela kalender WIB inklusif H−7 hingga H+7 (Asumsi 11)", () => {
    const tasks = [
      task("H-8", "2026-12-16T23:59:59+07:00"),
      task("H-7", "2026-12-17T00:00:00+07:00"),
      task("H+1", "2026-12-25T00:00:00+07:00"),
      task("H+2", "2026-12-26T00:00:00+07:00"),
      task("H+7", "2026-12-31T23:59:59+07:00"),
      task("H+8", "2027-01-01T00:00:00+07:00"),
    ];
    expect(groupsOf(tasks)).toEqual([
      { key: "overdue", ids: ["H-7"] },
      { key: "today", ids: [] },
      { key: "tomorrow", ids: ["H+1"] },
      { key: "thisWeek", ids: ["H+2", "H+7"] },
    ]);
  });

  it("memindahkan deadline UTC dan WIB setara dari besok ke hari ini saat tengah malam tahun baru", () => {
    const tasks = [
      task("A", "2027-01-01T00:00:00+07:00"),
      task("B", "2026-12-31T17:00:00Z"),
    ];
    expect(groupsOf(tasks, "2026-12-31T16:59:59Z")[2]).toEqual({
      key: "tomorrow",
      ids: ["A", "B"],
    });
    expect(groupsOf(tasks, "2027-01-01T00:00:00+07:00")[1]).toEqual({
      key: "today",
      ids: ["A", "B"],
    });
  });

  it("menolak now tanpa offset walaupun daftar kosong", () => {
    expect(() => groupTasks([], "2026-12-24T10:00:00")).toThrow(
      expect.objectContaining({
        name: "RangeError",
        message: expect.stringContaining("now"),
      }),
    );
  });

  it("menolak dueAt invalid setelah tugas valid dengan menyebut ID tugas", () => {
    const invalid = task("T1", "2026-02-30T10:00:00Z");
    expect(() =>
      groupTasks([TASK_FIXTURES[1], invalid], TASK_FIXTURE_NOW),
    ).toThrow(
      expect.objectContaining({
        name: "RangeError",
        message: expect.stringMatching(/dueAt.*T1/),
      }),
    );
  });
});
