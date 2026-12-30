import { expect, it } from "vitest";
import { eligibleTasks } from "@/lib/utils/eligible-tasks";
import { TASK_FIXTURES } from "@/components/features/tasks/fixtures";
import { taskFixtures } from "@/components/features/tasks/mock-tasks";

const now = "2026-12-28T17:00:00Z"; // 29 Dec, midnight WIB
const task = {
  ...TASK_FIXTURES[0],
  status: "published",
  dueAt: "2026-12-22T00:00:00+07:00",
};

it("has unique IDs even across excluded fixtures", () => {
  expect(new Set(taskFixtures.map((t) => t.id)).size).toBe(taskFixtures.length);
});

it("includes a task due exactly now", () => {
  expect(eligibleTasks([task], task.dueAt)).toEqual([task]);
});

it("rejects invalid reference times and impossible published deadlines", () => {
  expect(() => eligibleTasks([], "2026-12-29T10:00:00")).toThrow(RangeError);
  expect(() =>
    eligibleTasks([{ ...task, dueAt: "2026-02-30T00:00:00Z" }], now),
  ).toThrow(RangeError);
});

it("includes H-7 WIB and unlimited future deadlines, only for published tasks", () => {
  const future = { ...task, id: "future", dueAt: "2027-02-01T10:00:00Z" };
  const input = Object.freeze([
    future,
    { ...task, id: "old", dueAt: "2026-12-21T16:59:59.999Z" },
    task,
    ...["draft", "archived"].map((status) => ({ ...task, status, id: status })),
  ]);
  expect(eligibleTasks(input, now)).toEqual([task, future]);
  expect(eligibleTasks([task], "2026-12-29T16:59:59Z")).toEqual([task]);
  expect(eligibleTasks([task], "2026-12-29T17:00:00Z")).toEqual([]);
});

it("orders actual instants then IDs across completion states without mutating input", () => {
  const input = Object.freeze([
    Object.freeze({ ...task, id: "B", dueAt: "2026-12-29T01:00:00Z" }),
    Object.freeze({ ...task, id: "A", dueAt: "2026-12-29T08:00:00+07:00" }),
    Object.freeze({ ...task, id: "C", isCompleted: true }),
  ]);
  expect(eligibleTasks(input, now).map((t) => t.id)).toEqual(["C", "A", "B"]);
  expect(input.map((t) => t.id)).toEqual(["B", "A", "C"]);
});
