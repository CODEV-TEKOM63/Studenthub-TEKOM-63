import type {
  TaskCardData,
  TaskGroupData,
  TaskGroupKey,
} from "@/components/features/tasks/presentation";
import { parseTimestamp } from "./task-timestamp";

const GROUP_ORDER: readonly TaskGroupKey[] = [
  "overdue",
  "today",
  "tomorrow",
  "thisWeek",
];
const DAY_MS = 86_400_000;
const wibDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  calendar: "iso8601",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function wibCalendarDay(instant: number): number {
  const parts = wibDate.formatToParts(instant);
  const year = parts
    .find(({ type }) => type === "year")!
    .value.padStart(4, "0");
  const month = parts.find(({ type }) => type === "month")!.value;
  const day = parts.find(({ type }) => type === "day")!.value;
  // Encode the WIB date as a UTC day number for calendar arithmetic.
  return Date.parse(`${year}-${month}-${day}T00:00:00Z`) / DAY_MS;
}

/** Groups tasks already filtered to published, retaining all four sections. */
export function groupTasks(
  tasks: readonly TaskCardData[],
  now: string,
): TaskGroupData[] {
  const nowInstant = parseTimestamp(now, "now");
  const today = wibCalendarDay(nowInstant);
  const groups: Record<
    TaskGroupKey,
    { task: TaskCardData; deadline: number }[]
  > = {
    overdue: [],
    today: [],
    tomorrow: [],
    thisWeek: [],
  };

  for (const task of tasks) {
    const deadline = parseTimestamp(task.dueAt, `dueAt (task ${task.id})`);
    const dayOffset = wibCalendarDay(deadline) - today;
    const entry = { task, deadline };

    if (dayOffset < -7 || dayOffset > 7) continue;
    if (!task.isCompleted && deadline < nowInstant) {
      groups.overdue.push(entry);
    } else if (dayOffset === 0) {
      groups.today.push(entry);
    } else if (dayOffset === 1) {
      groups.tomorrow.push(entry);
    } else if (dayOffset >= 2) {
      groups.thisWeek.push(entry);
    }
  }

  return GROUP_ORDER.map((key) => ({
    key,
    tasks: groups[key]
      .sort(
        (a, b) =>
          Number(a.task.isCompleted) - Number(b.task.isCompleted) ||
          a.deadline - b.deadline ||
          (a.task.id < b.task.id ? -1 : Number(a.task.id > b.task.id)),
      )
      .map(({ task }) => task),
  }));
}
