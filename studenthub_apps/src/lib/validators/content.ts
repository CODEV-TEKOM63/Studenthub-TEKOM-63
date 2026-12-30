import { z } from "zod";
import { httpUrlSchema } from "@/lib/validators/tasks";

/** Enum status konten informasi: `draft`, `published`, atau `archived`. */
export const contentStatusSchema = z.enum(["draft", "published", "archived"]);

/** Validasi string tanggal kalender format `YYYY-MM-DD` (menolak tanggal tidak nyata seperti 2026-02-30). */
const isoDateOnlySchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    return (
      parsed.getUTCFullYear() === year &&
      parsed.getUTCMonth() === month - 1 &&
      parsed.getUTCDate() === day
    );
  }, "Tanggal kalender tidak valid");

/** Normalisasi field teks opsional: trim spasi dan ubah string kosong menjadi `null`. */
const optionalTrimmedString = z
  .preprocess(
    (value) => (typeof value === "string" ? value.trim() : value),
    z.string().nullable().optional(),
  )
  .transform((value) => (value === "" ? null : (value ?? null)));

/** Normalisasi URL opsional: string kosong diubah menjadi `null`, selain itu wajib HTTP/HTTPS valid. */
const optionalHttpUrl = z.preprocess((value) => {
  if (typeof value === "string" && value.trim() === "") return null;
  return value;
}, httpUrlSchema.nullable().optional());

/**
 * Schema validasi pengumuman (REQ-32).
 * Field `source` bersifat opsional, termasuk ketika status `published`.
 */
export const announcementSchema = z.object({
  title: z.string().trim().min(1, "Judul pengumuman wajib diisi").max(200),
  body: z.string().trim().min(1, "Isi pengumuman wajib diisi"),
  category: optionalTrimmedString,
  is_pinned: z.boolean().default(false),
  source: optionalTrimmedString,
  status: contentStatusSchema.default("draft"),
});

/**
 * Schema validasi info beasiswa (REQ-32).
 * Field `source` boleh kosong saat `draft`/`archived`, tetapi wajib diisi saat `status === "published"`.
 */
export const scholarshipSchema = z
  .object({
    title: z.string().trim().min(1, "Judul beasiswa wajib diisi").max(200),
    organizer: z.string().trim().min(1, "Penyelenggara wajib diisi").max(200),
    description: z.string().trim().min(1, "Deskripsi beasiswa wajib diisi"),
    requirements: optionalTrimmedString,
    deadline: isoDateOnlySchema,
    apply_url: optionalHttpUrl,
    source: optionalTrimmedString,
    status: contentStatusSchema.default("draft"),
  })
  .superRefine((data, ctx) => {
    if (data.status === "published" && !data.source) {
      ctx.addIssue({
        code: "custom",
        path: ["source"],
        message: "Sumber (source) wajib diisi saat mempublikasikan beasiswa.",
      });
    }
  });

/**
 * Schema validasi info lomba (REQ-32).
 * Field `source` boleh kosong saat `draft`/`archived`, tetapi wajib diisi saat `status === "published"`.
 */
export const competitionSchema = z
  .object({
    title: z.string().trim().min(1, "Judul lomba wajib diisi").max(200),
    organizer: z.string().trim().min(1, "Penyelenggara wajib diisi").max(200),
    category: optionalTrimmedString,
    description: z.string().trim().min(1, "Deskripsi lomba wajib diisi"),
    prize: optionalTrimmedString,
    deadline: isoDateOnlySchema,
    apply_url: optionalHttpUrl,
    source: optionalTrimmedString,
    status: contentStatusSchema.default("draft"),
  })
  .superRefine((data, ctx) => {
    if (data.status === "published" && !data.source) {
      ctx.addIssue({
        code: "custom",
        path: ["source"],
        message: "Sumber (source) wajib diisi saat mempublikasikan lomba.",
      });
    }
  });

export type AnnouncementInput = z.infer<typeof announcementSchema>;
export type ScholarshipInput = z.infer<typeof scholarshipSchema>;
export type CompetitionInput = z.infer<typeof competitionSchema>;
