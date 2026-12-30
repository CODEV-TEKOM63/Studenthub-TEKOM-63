"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { TaskCardData } from "./presentation";
import { TaskEntry } from "./TaskEntry";
import { useTaskSession } from "./TaskSession";

const selectStyle =
  "mt-2 min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-foreground";

export function TaskList({
  tasks,
  now,
}: {
  tasks: readonly TaskCardData[];
  now: string;
}) {
  const { isCompleted } = useTaskSession();
  const [course, setCourse] = useState("");
  const [status, setStatus] = useState("");
  const count = useRef<HTMLHeadingElement>(null);
  if (!tasks.length) return <p role="status">Belum ada tugas yang tersedia.</p>;

  const courses = new Map(tasks.map((t) => [t.course.code, t.course.name]));
  const results = tasks.filter((task) => {
    const done = isCompleted(task);
    return (
      (!course || course === task.course.code) &&
      (!status || status === (done ? "completed" : "incomplete"))
    );
  });
  const focusCount = () => count.current?.focus();

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <Label htmlFor="course">Mata kuliah</Label>
          <select
            className={selectStyle}
            id="course"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
          >
            <option value="">Semua mata kuliah</option>
            {Array.from(courses, ([code, name]) => (
              <option key={code} value={code}>
                {code} · {name}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-0">
          <Label htmlFor="completion">Status penyelesaian</Label>
          <select
            className={selectStyle}
            id="completion"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Semua status</option>
            <option value="incomplete">Belum selesai</option>
            <option value="completed">Selesai</option>
          </select>
        </div>
      </div>
      <h2
        ref={count}
        tabIndex={-1}
        aria-live="polite"
        className="rounded focus-visible:outline-2 focus-visible:outline-ring"
      >
        {results.length} tugas
      </h2>
      {results.length ? (
        <ul className="grid gap-4" role="list">
          {results.map((task) => (
            <li key={task.id} className="min-w-0">
              <TaskEntry
                task={task}
                now={now}
                detailHref={`/tasks/${task.id}`}
                onLeaveFilter={status ? focusCount : undefined}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="space-y-3">
          <p>Tidak ada tugas yang sesuai dengan filter.</p>
          <Button
            variant="outline"
            className="min-h-11"
            onClick={() => {
              setCourse("");
              setStatus("");
              focusCount();
            }}
          >
            Atur ulang filter
          </Button>
        </div>
      )}
    </>
  );
}
