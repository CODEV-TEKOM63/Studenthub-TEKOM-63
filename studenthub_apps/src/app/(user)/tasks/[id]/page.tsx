import Link from "next/link";
import { notFound } from "next/navigation";
import {
  findTask,
  listedTasks,
  referenceTime,
  toTaskCardData,
} from "@/components/features/tasks/mock-tasks";
import { TaskEntry } from "@/components/features/tasks/TaskEntry";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Detail Tugas" };

export function generateStaticParams() {
  return listedTasks.map(({ id }) => ({ id }));
}

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const task = findTask(id);
  if (!task) notFound();
  return (
    <>
      <Button asChild variant="outline" className="min-h-11 w-fit">
        <Link href="/tasks">Kembali ke daftar tugas</Link>
      </Button>
      <h1 className="text-2xl font-bold">Detail tugas</h1>
      <section className="group/info space-y-3">
        <h2 className="sr-only">Informasi tugas</h2>
        <TaskEntry task={toTaskCardData(task)} now={referenceTime} />
        {/* TaskCard renders external anchors only after validating their URLs. */}
        <p className="text-sm text-muted-foreground group-has-[article_a[target]]/info:hidden">
          Tidak ada tautan atau lampiran.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg">Deskripsi</h2>
        <p className="whitespace-pre-wrap">
          {task.description?.trim() || "Tidak ada deskripsi tugas."}
        </p>
      </section>
    </>
  );
}
