import { z } from "zod";

export const IPB_EMAIL_DOMAIN = "apps.ipb.ac.id";

const NIM_REGEX = /^[A-Z][0-9]{10}$/;

/**
 * Schema validasi & normalisasi NIM mahasiswa IPB (REQ-04).
 * Melakukan `trim().toUpperCase()` sebelum memeriksa pola 1 huruf + 10 digit.
 */
export const nimSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim().toUpperCase() : value),
  z.string().regex(NIM_REGEX, "NIM harus terdiri dari 1 huruf dan 10 digit"),
);

/**
 * Schema validasi & normalisasi email IPB (REQ-02).
 * Melakukan `trim().toLowerCase()` dan memastikan domain persis `@apps.ipb.ac.id`.
 * Dipakai di client untuk UX dan wajib diulang server-side.
 */
export const ipbEmailSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim().toLowerCase() : value),
  z
    .string()
    .email("Format email tidak valid")
    .refine((email) => {
      const atIndex = email.lastIndexOf("@");
      if (atIndex === -1) return false;
      return email.slice(atIndex + 1) === IPB_EMAIL_DOMAIN;
    }, `Email harus menggunakan domain @${IPB_EMAIL_DOMAIN}`),
);

/**
 * Schema kekuatan password kandidat (REQ-06, REQ-09):
 * minimal 8 karakter, mengandung huruf besar, huruf kecil, angka, dan simbol.
 * Sengaja dipisah dari pengecekan apakah password baru berbeda dengan password awal.
 */
export const passwordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter")
  .regex(/[A-Z]/, "Password harus mengandung minimal 1 huruf besar")
  .regex(/[a-z]/, "Password harus mengandung minimal 1 huruf kecil")
  .regex(/[0-9]/, "Password harus mengandung minimal 1 angka")
  .regex(/[^A-Za-z0-9\s]/, "Password harus mengandung minimal 1 simbol");

/**
 * Memvalidasi kandidat password dan mengembalikan daftar pesan error per kriteria
 * agar mudah ditampilkan pada form ganti password (Design §7).
 */
export function validatePassword(password: string): {
  valid: boolean;
  errors: string[];
} {
  const result = passwordSchema.safeParse(password);
  if (result.success) {
    return { valid: true, errors: [] };
  }
  return {
    valid: false,
    errors: result.error.issues.map((issue) => issue.message),
  };
}

/** Schema payload form aktivasi akun (`/activate`, REQ-02). */
export const activateSchema = z.object({
  email: ipbEmailSchema,
});

/** Schema payload form login menggunakan NIM dan password (`/login`, REQ-04). */
export const loginSchema = z.object({
  nim: nimSchema,
  password: z.string().min(1, "Password wajib diisi"),
});

/** Schema payload ganti password wajib (`changePassword`, REQ-06). */
export const changePasswordSchema = z.object({
  newPassword: passwordSchema,
});

export type ActivateInput = z.infer<typeof activateSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
