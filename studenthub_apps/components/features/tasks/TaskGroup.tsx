"use client";

import * as React from "react";
import { TaskCard } from "./TaskCard";
import type { TaskCardProps } from "./TaskCard";
import type {
  TaskActionFeedback,
  TaskGroupData,
  TaskGroupKey,
} from "./presentation";

export type TaskGroupProps = {
  group: TaskGroupData;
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

export function TaskGroup({
  group,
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
        className="mb-3 flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-900 after:ml-2 after:h-px after:flex-1 after:bg-slate-200 dark:text-slate-100 dark:after:bg-slate-700"
      >
        {GROUP_LABELS[group.key]}
        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-sm tabular-nums text-slate-700 group-data-[overdue=true]:bg-rose-100 group-data-[overdue=true]:text-rose-900 dark:bg-slate-800 dark:text-slate-200">
          {group.tasks.length}
          <span className="sr-only"> tugas</span>
        </span>
      </h2>
      {group.tasks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-600 dark:border-slate-600 dark:text-slate-300">
          Tidak ada tugas di kelompok ini.
        </p>
      ) : (
        <ul role="list" className="grid grid-cols-1 gap-4">
          {group.tasks.map((task) => (
            <li key={task.id} className="min-w-0">
              <TaskCard
                task={task}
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
