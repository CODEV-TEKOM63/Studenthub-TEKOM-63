"use client";

import { startTransition } from "react";
import { TaskListState } from "@/components/features/tasks/TaskListState";

export default function TasksError({ retry }: { retry: () => void }) {
  return <TaskListState state="error" onRetry={() => startTransition(retry)} />;
}
