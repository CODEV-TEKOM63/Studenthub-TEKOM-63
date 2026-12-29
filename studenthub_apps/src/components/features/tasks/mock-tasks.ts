import { eligibleTasks } from "@/lib/utils/eligible-tasks";
import type { TaskCardData } from "./presentation";

export type TaskDetail = TaskCardData & { description: string | null };
type MockTask = TaskDetail & { status: "draft" | "published" };

export const referenceTime = "2026-12-29T10:00:00+07:00";
const courses = [
  { code: "SIM-01", name: "Praktikum Simulasi" },
  { code: "DAT-02", name: "Analisis Data" },
  { code: "JAR-03", name: "Jaringan Komputer" },
];

export const taskFixtures: readonly MockTask[] = [
  {
    id: "sim-1",
    course: courses[0],
    title: "Model antrean kantin",
    description:
      "Bandingkan waktu tunggu untuk dua dan tiga loket. Sertakan grafik hasil simulasi.",
    dueAt: "2026-12-26T17:00:00+07:00",
    status: "published",
    isCompleted: false,
    links: ["https://example.org/panduan/antrean"],
  },
  {
    id: "dat-1",
    course: courses[1],
    title: "Grafik curah hujan",
    description: "Buat grafik bulanan dan jelaskan pola musiman yang terlihat.",
    dueAt: "2026-12-29T13:00:00+07:00",
    status: "published",
    isCompleted: true,
    links: [],
  },
  {
    id: "jar-1",
    course: courses[2],
    title: "Rancangan jaringan laboratorium",
    description:
      "Gambarkan topologi dan jelaskan pilihan perangkat untuk dua ruangan.",
    dueAt: "2026-12-29T20:00:00+07:00",
    status: "published",
    isCompleted: false,
    links: ["https://example.com/denah"],
  },
  {
    id: "dat-2",
    course: courses[1],
    title: "Laporan analisis kualitas udara",
    description:
      "Hitung median harian dan jelaskan cara menangani pengukuran yang hilang.",
    dueAt: "2027-01-12T08:00:00+07:00",
    status: "published",
    isCompleted: false,
    links: [],
  },
  {
    id: "sim-0",
    course: courses[0],
    title: "Pengantar simulasi",
    description: "Uraikan langkah simulasi.",
    dueAt: "2026-12-21T23:59:59+07:00",
    status: "published",
    isCompleted: false,
    links: [],
  },
  {
    id: "jar-2",
    course: courses[2],
    title: "Konfigurasi router",
    description: "Susun tabel rute.",
    dueAt: "2027-01-02T11:00:00+07:00",
    status: "draft",
    isCompleted: false,
    links: [],
  },
];

export function toTaskCardData(task: TaskCardData): TaskCardData {
  const { id, title, course, dueAt, links, isCompleted } = task;
  return {
    id,
    title,
    course: { code: course.code, name: course.name },
    dueAt,
    links,
    isCompleted,
  };
}

export const listedTasks = eligibleTasks(taskFixtures, referenceTime);
export function findTask(id: string) {
  return listedTasks.find((task) => task.id === id);
}
