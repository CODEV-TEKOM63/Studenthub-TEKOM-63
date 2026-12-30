"use client";

import { useEffect, useState } from "react";
import { parseTimestamp } from "@/lib/utils/task-timestamp";
import { TaskCard } from "./TaskCard";
import { useTaskSession } from "./TaskSession";
import type { TaskCardData } from "./presentation";

type Props = {
  task: TaskCardData;
  now: string;
  detailHref?: string;
  onLeaveFilter?: () => void;
};

function isPastDue(dueAt: string, now: string): boolean {
  let deadline: number;
  try {
    deadline = parseTimestamp(dueAt, "dueAt");
  } catch (error) {
    if (error instanceof RangeError) return false;
    throw error;
  }
  return deadline < parseTimestamp(now, "now");
}

export function TaskEntry({ task, now, detailHref, onLeaveFilter }: Props) {
  const session = useTaskSession();
  const [updated, setUpdated] = useState(false);
  // Next.js hides cached routes with Activity and cleans up their effects.
  useEffect(() => () => setUpdated(false), []);
  const isCompleted = session.isCompleted(task);
  return (
    <TaskCard
      task={{ ...task, isCompleted }}
      detailHref={detailHref}
      isOverdue={!isCompleted && isPastDue(task.dueAt, now)}
      actionFeedback={updated ? { status: "success", isCompleted } : undefined}
      onToggleComplete={(id, next) => {
        if (next === isCompleted) return;
        onLeaveFilter?.();
        session.toggle(id, next);
        setUpdated(true);
      }}
    />
  );
}
