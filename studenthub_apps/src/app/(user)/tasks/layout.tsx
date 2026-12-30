import { TaskSession } from "@/components/features/tasks/TaskSession";

export default function TasksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TaskSession>
      <main className="mx-auto grid w-full max-w-3xl min-w-0 gap-5 px-4 py-6 wrap-anywhere sm:px-6 sm:py-10">
        {children}
      </main>
    </TaskSession>
  );
}
