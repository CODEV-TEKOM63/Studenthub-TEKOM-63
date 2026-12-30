"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { TaskCardData } from "./presentation";

type Completion = {
  changes: ReadonlyMap<string, boolean>;
  toggle: (id: string, completed: boolean) => void;
};

const CompletionContext = createContext<Completion | null>(null);

export function useTaskSession() {
  const session = useContext(CompletionContext);
  if (!session) throw new Error("Missing TaskSession");
  return {
    isCompleted: (task: TaskCardData) =>
      session.changes.get(task.id) ?? task.isCompleted,
    toggle: session.toggle,
  };
}

export function TaskSession({ children }: { children: ReactNode }) {
  const [changes, setChanges] = useState(new Map<string, boolean>());
  function toggle(id: string, completed: boolean) {
    setChanges((prev) =>
      prev.get(id) === completed ? prev : new Map(prev).set(id, completed),
    );
  }
  return (
    <CompletionContext.Provider value={{ changes, toggle }}>
      {children}
    </CompletionContext.Provider>
  );
}
