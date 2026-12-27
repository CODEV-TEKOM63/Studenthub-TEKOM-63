export type TaskCardData = {
  id: string;
  title: string;
  course: { code: string; name: string };
  dueAt: string; // ISO 8601 timestamp with an explicit offset or Z
  links: readonly string[];
  isCompleted: boolean;
};

export type TaskGroupKey = "overdue" | "today" | "tomorrow" | "thisWeek";

export type TaskGroupData = {
  key: TaskGroupKey;
  tasks: readonly TaskCardData[];
};

export type TaskActionFeedback =
  | { status: "idle" }
  | { status: "pending" }
  | { status: "success"; isCompleted: boolean }
  | { status: "error" };
