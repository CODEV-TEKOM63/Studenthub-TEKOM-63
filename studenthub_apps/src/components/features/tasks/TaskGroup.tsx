"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { TaskCard } from "./TaskCard";
import type { TaskCardProps } from "./TaskCard";
import type {
  TaskActionFeedback,
  TaskCardData,
  TaskGroupData,
  TaskGroupKey,
} from "./presentation";

export type TaskGroupProps = {
  group: TaskGroupData;
  getDetailHref?: (task: TaskCardData) => string | undefined;
  actionFeedbackByTaskId?: Readonly<
    Partial<Record<string, TaskActionFeedback>>
  >;
  onToggleComplete: TaskCardProps["onToggleComplete"];
};

const GROUP_LABELS: Record<TaskGroupKey, string> = {
  overdue: "Terlambat",
  today: "Hari ini",
  tomorrow: "Besok",
  thisWeek: "Minggu ini",
};

/**
 * REQ-18: Jika semua kelompok kosong, parent menyembunyikan seluruh seksi
 * dan menampilkan TaskListState dengan state="empty".
 */
export function TaskGroup({
  group,
  getDetailHref,
  actionFeedbackByTaskId,
  onToggleComplete,
}: TaskGroupProps) {
  const headingId = React.useId();

  return (
    <section
      aria-labelledby={headingId}
      data-overdue={group.key === "overdue"}
      className="group min-w-0"
    >
      <h2
        id={headingId}
        tabIndex={-1}
        className="mb-3 flex flex-wrap items-center gap-2 rounded text-lg font-semibold tracking-tight after:ml-2 after:h-px after:flex-1 after:bg-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{GROUP_LABELS[group.key]}</span>{" "}
        <Badge
          variant={group.key === "overdue" ? "destructive" : "secondary"}
          className="tabular-nums group-data-[overdue=true]:text-foreground"
        >
          {group.tasks.length}
          <span className="sr-only"> tugas</span>
        </Badge>
      </h2>
      {group.tasks.length === 0 ? (
        <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
          Tidak ada tugas di kelompok ini.
        </p>
      ) : (
        <ul role="list" className="grid grid-cols-1 gap-4">
          {group.tasks.map((task) => (
            <li key={task.id} className="min-w-0">
              <TaskCard
                task={task}
                detailHref={getDetailHref?.(task)}
                isOverdue={group.key === "overdue"}
                actionFeedback={actionFeedbackByTaskId?.[task.id]}
                onToggleComplete={onToggleComplete}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
