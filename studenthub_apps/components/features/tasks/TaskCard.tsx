"use client";

import * as React from "react";
import { parseTimestamp } from "../../../lib/utils/task-timestamp";
import type { TaskActionFeedback, TaskCardData } from "./presentation";

export type TaskCardProps = {
  task: TaskCardData;
  actionFeedback?: TaskActionFeedback;
  onToggleComplete: (taskId: string, nextIsCompleted: boolean) => void;
};

const deadlineFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  dateStyle: "long",
  timeStyle: "short",
});

function getHttpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export function TaskCard({
  task,
  actionFeedback,
  onToggleComplete,
}: TaskCardProps) {
  const titleId = React.useId();
  let deadline: number | null = null;
  try {
    deadline = parseTimestamp(task.dueAt, "dueAt");
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
  }
  const links = [...new Set(task.links.map(getHttpUrl))].filter(
    (url): url is string => url !== null,
  );
  const actionLabel = task.isCompleted ? "Batalkan Selesai" : "Tandai Selesai";
  const isPending = actionFeedback?.status === "pending";
  let statusMessage = "";
  if (isPending) {
    statusMessage = "Memproses perubahan status…";
  } else if (actionFeedback?.status === "success") {
    statusMessage = actionFeedback.isCompleted
      ? "Tugas berhasil ditandai selesai."
      : "Status selesai berhasil dibatalkan.";
  }

  return (
    <article
      aria-labelledby={titleId}
      className="@container min-w-0 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm wrap-anywhere data-[done=true]:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:data-[done=true]:bg-slate-900/60"
      data-done={task.isCompleted}
    >
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-bold tracking-wide text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
          {task.course.code}
        </span>
        <span className="min-w-0 flex-1 basis-32 text-slate-600 dark:text-slate-300">
          {task.course.name}
        </span>
        <span className="sr-only">Status:</span>
        {task.isCompleted ? (
          <strong className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
            <span aria-hidden="true">✓ </span>Selesai
          </strong>
        ) : (
          <>
            <strong className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 group-data-[overdue=true]:hidden dark:bg-slate-800 dark:text-slate-200">
              Belum selesai
            </strong>
            <strong className="hidden rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-900 group-data-[overdue=true]:block dark:bg-rose-950 dark:text-rose-200">
              Terlambat<span className="sr-only">, belum selesai</span>
            </strong>
          </>
        )}
      </div>
      <h3
        id={titleId}
        className="mt-3 text-lg leading-snug font-semibold tracking-tight"
      >
        {task.title}
      </h3>
      <p className="mt-1 flex flex-wrap items-center gap-x-1 text-sm text-slate-600 dark:text-slate-300">
        <svg
          aria-hidden="true"
          className="mr-1 size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 6v6l4 2" />
        </svg>
        Tenggat:{" "}
        {deadline !== null ? (
          <time dateTime={task.dueAt}>
            {deadlineFormatter.format(deadline)} WIB
          </time>
        ) : (
          "Tidak tersedia"
        )}
      </p>

      {links.length > 0 && (
        <ul
          aria-label="Tautan tugas"
          className="mt-2 flex flex-wrap gap-x-4 text-sm"
        >
          {links.map((url) => (
            <li key={url} className="min-w-0">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 min-w-11 items-center gap-1 rounded text-indigo-700 underline underline-offset-4 hover:text-indigo-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:text-indigo-300 dark:hover:text-indigo-100"
              >
                <span>
                  {url}
                  <span className="sr-only"> (buka di tab baru)</span>
                </span>
                <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-3 @lg:flex-row-reverse @lg:items-center @lg:justify-between dark:border-slate-700">
        <button
          type="button"
          disabled={isPending}
          aria-label={`${actionLabel}: ${task.title}`}
          onClick={() => {
            if (!isPending) onToggleComplete(task.id, !task.isCompleted);
          }}
          className={`min-h-11 min-w-11 shrink-0 cursor-pointer rounded-lg border px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-wait disabled:opacity-60 ${
            task.isCompleted
              ? "border-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              : "border-indigo-700 bg-indigo-700 text-white hover:bg-indigo-800"
          }`}
        >
          {actionLabel}
        </button>
        <div
          role="status"
          className="text-sm text-slate-700 empty:sr-only dark:text-slate-200"
        >
          {statusMessage}
        </div>
        <div
          role="alert"
          className="text-sm text-rose-800 empty:sr-only dark:text-rose-200"
        >
          {actionFeedback?.status === "error"
            ? "Gagal mengubah status tugas. Silakan coba lagi."
            : ""}
        </div>
      </div>
    </article>
  );
}
