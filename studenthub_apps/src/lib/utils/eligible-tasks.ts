import type { TaskCardData } from "@/components/features/tasks/presentation";
import { parseTimestamp } from "./task-timestamp";

export function eligibleTasks<T extends TaskCardData & { status: string }>(
  tasks: readonly T[],
  now: string,
): T[] {
  // Provisional H-7 inclusive. Jakarta uses UTC+7 throughout the year.
  const day = 86_400_000;
  const offset = 7 * 3_600_000;
  const today = Math.floor((parseTimestamp(now, "now") + offset) / day);
  const cutoff = (today - 7) * day - offset;

  return tasks
    .filter((task) => task.status === "published")
    .map((task) => ({ task, deadline: parseTimestamp(task.dueAt, "dueAt") }))
    .filter(({ deadline }) => deadline >= cutoff)
    .sort(
      (a, b) =>
        a.deadline - b.deadline || a.task.id.localeCompare(b.task.id, "en"),
    )
    .map(({ task }) => task);
}
