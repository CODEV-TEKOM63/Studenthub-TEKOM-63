import {
  listedTasks,
  referenceTime,
  toTaskCardData,
} from "@/components/features/tasks/mock-tasks";
import { TaskList } from "@/components/features/tasks/TaskList";

export const metadata = { title: "Daftar Tugas" };

export default function TasksPage() {
  return (
    <>
      <header>
        <h1 className="text-2xl font-bold">Daftar tugas</h1>
        <p className="mt-1 text-muted-foreground">
          Tugas diurutkan dari tenggat paling awal. Status selesai direset saat
          halaman dimuat ulang.
        </p>
      </header>
      <TaskList tasks={listedTasks.map(toTaskCardData)} now={referenceTime} />
    </>
  );
}
