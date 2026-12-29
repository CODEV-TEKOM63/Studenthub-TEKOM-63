import type { TaskCardData } from "./presentation";

export const TASK_FIXTURE_NOW = "2026-12-24T10:00:00+07:00";

const simulatedCourse = { code: "SIM-01", name: "Praktikum Simulasi" };

export const TASK_FIXTURES: readonly TaskCardData[] = [
  {
    id: "T1",
    title: "Latihan T1",
    course: simulatedCourse,
    dueAt: "2026-12-23T19:00:00+07:00",
    links: [],
    isCompleted: false,
  },
  {
    id: "T2",
    title: "Latihan T2",
    course: simulatedCourse,
    dueAt: "2026-12-24T16:00:00+07:00",
    isCompleted: false,
    links: ["https://example.com/panduan", "https://example.org/lampiran"],
  },
  {
    id: "T3",
    title: "Latihan T3",
    course: simulatedCourse,
    dueAt: "2026-12-24T12:00:00+07:00",
    links: [],
    isCompleted: true,
  },
  {
    id: "T4",
    title: "Latihan T4",
    course: simulatedCourse,
    dueAt: "2026-12-24T14:00:00+07:00",
    links: [],
    isCompleted: false,
  },
  {
    id: "T5",
    title: "Latihan T5",
    course: simulatedCourse,
    dueAt: "2026-12-25T00:00:00+07:00",
    links: [],
    isCompleted: false,
  },
  {
    id: "T6",
    title: "Latihan T6",
    course: simulatedCourse,
    dueAt: "2026-12-26T09:00:00+07:00",
    links: [],
    isCompleted: false,
  },
  {
    id: "T7",
    title: "Latihan T7",
    course: simulatedCourse,
    dueAt: "2026-12-31T23:59:00+07:00",
    links: [],
    isCompleted: false,
  },
];
