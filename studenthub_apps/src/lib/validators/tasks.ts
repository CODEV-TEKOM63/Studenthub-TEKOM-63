import { z } from "zod";
import { parseTimestamp } from "@/lib/utils/task-timestamp";

/** Status publikasi tugas (`draft` atau `published`). */
export const taskStatusSchema = z.enum(["draft", "published"]);

/**
 * Validasi URL tautan yang hanya mengizinkan protokol `http:` atau `https:`
 * untuk mencegah skema berbahaya seperti `javascript:` atau `data:`.
 */
export const httpUrlSchema = z
  .string()
  .trim()
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "URL harus valid dan menggunakan protokol http atau https");

const dueAtSchema = z
  .string()
  .trim()
  .min(1, "Batas waktu wajib diisi")
  .refine(
    (value) => {
      try {
        parseTimestamp(value, "due_at");
        return true;
      } catch {
        return false;
      }
    },
    {
      message:
        "Format tanggal/waktu harus ISO 8601 yang valid dengan zona waktu eksplisit (misal +07:00 atau Z)",
    },
  );

const LEGACY_TASK_KEYS = ["attachment_url", "external_link"] as const;

const taskBaseSchema = z
  .object({
    course_id: z.string().uuid("Course ID tidak valid"),
    title: z.string().trim().min(1, "Judul tugas wajib diisi").max(200),
    due_at: dueAtSchema,
    description: z.string().trim().nullable().optional(),
    links: z.array(httpUrlSchema).default([]),
    status: taskStatusSchema.default("draft"),
  })
  .strict();

const rejectLegacyTaskKeys = z.looseObject({}).superRefine((record, ctx) => {
  for (const legacyKey of LEGACY_TASK_KEYS) {
    if (legacyKey in record) {
      ctx.addIssue({
        code: "custom",
        path: [legacyKey],
        message: `Key lama "${legacyKey}" tidak didukung; gunakan "links".`,
      });
    }
  }
});

/**
 * Schema validasi pembuatan/pembaruan tugas (REQ-12).
 * Mendukung `description` markdown opsional dan `links` sebagai array URL.
 * Menolak key lama `attachment_url` dan `external_link` dengan pesan spesifik
 * sebelum validasi `.strict()` menolak key asing lainnya.
 */
export const taskSchema = rejectLegacyTaskKeys.pipe(taskBaseSchema);

export type TaskInput = z.infer<typeof taskSchema>;
