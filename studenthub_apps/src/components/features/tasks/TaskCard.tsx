"use client";

import Link from "next/link";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { parseTimestamp } from "@/lib/utils/task-timestamp";
import type { TaskActionFeedback, TaskCardData } from "./presentation";

export type TaskCardProps = {
  task: TaskCardData;
  detailHref?: string;
  isOverdue?: boolean;
  actionFeedback?: TaskActionFeedback;
  onToggleComplete: (taskId: string, nextIsCompleted: boolean) => void;
};

const TASK_DETAIL_PATH = /^\/tasks\/[A-Za-z0-9_-]+$/;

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
  detailHref,
  isOverdue = false,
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
      className="@container min-w-0 wrap-anywhere"
    >
      <Card
        className="data-[done=true]:bg-muted/50"
        data-done={task.isCompleted}
      >
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className="h-auto max-w-full shrink whitespace-normal font-semibold"
            >
              {task.course.code}
            </Badge>
            <span className="min-w-0 flex-1 basis-32 text-muted-foreground">
              {task.course.name}
            </span>
            <span className="sr-only">Status:</span>
            {task.isCompleted ? (
              <Badge asChild>
                <strong>
                  <span aria-hidden="true">&#10003;</span>Selesai
                </strong>
              </Badge>
            ) : isOverdue ? (
              <Badge asChild variant="destructive" className="text-foreground">
                <strong>
                  Terlambat<span className="sr-only">, belum selesai</span>
                </strong>
              </Badge>
            ) : (
              <Badge asChild variant="outline">
                <strong>Belum selesai</strong>
              </Badge>
            )}
          </div>
          <h3
            id={titleId}
            className="mt-3 text-lg leading-snug font-semibold tracking-tight"
          >
            {typeof detailHref === "string" &&
            TASK_DETAIL_PATH.test(detailHref) ? (
              <Link
                href={detailHref}
                className="inline-flex min-h-11 min-w-11 max-w-full scroll-my-2 items-center rounded text-primary underline underline-offset-4 wrap-anywhere hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {task.title}
              </Link>
            ) : (
              task.title
            )}
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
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
                    className="flex min-h-11 min-w-11 scroll-my-2 items-center gap-1 rounded text-primary underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-2 @lg:flex-row-reverse @lg:items-center @lg:justify-between">
          <Button
            variant={task.isCompleted ? "outline" : "default"}
            type="button"
            disabled={isPending}
            data-task-action={task.id}
            aria-label={`${actionLabel}: ${task.title}`}
            onClick={() => {
              if (!isPending) onToggleComplete(task.id, !task.isCompleted);
            }}
            className="min-h-11 min-w-11 scroll-my-2 px-4 font-semibold focus-visible:ring-ring"
          >
            {actionLabel}
          </Button>
          <div
            role="status"
            tabIndex={isPending ? -1 : undefined}
            className="rounded text-muted-foreground empty:sr-only focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {statusMessage}
          </div>
          <div role="alert" className="text-destructive empty:sr-only">
            {actionFeedback?.status === "error"
              ? "Gagal mengubah status tugas. Silakan coba lagi."
              : ""}
          </div>
        </CardFooter>
      </Card>
    </article>
  );
}
