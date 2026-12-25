"use client";

import { useState, type FormEvent } from "react";
import {
  normalizeNim,
  validateRosterInput,
} from "@/lib/validators/roster";
import type {
  RosterEntry,
  RosterFieldErrors,
  RosterFormInput,
} from "@/types/roster";

interface RosterFormModalProps {
  mode: "create" | "edit";
  initialEntry?: RosterEntry | null;
  existingEntries: RosterEntry[];
  onClose: () => void;
  onSubmit: (data: RosterFormInput) => void;
}

export function RosterFormModal({
  mode,
  initialEntry,
  existingEntries,
  onClose,
  onSubmit,
}: RosterFormModalProps) {
  const [nim, setNim] = useState(initialEntry?.nim ?? "");
  const [fullName, setFullName] = useState(initialEntry?.full_name ?? "");
  const [ipbEmail, setIpbEmail] = useState(initialEntry?.ipb_email ?? "");
  const [errors, setErrors] = useState<RosterFieldErrors>({});

  const isEdit = mode === "edit";
  const emailLocked =
    isEdit &&
    initialEntry != null &&
    (initialEntry.status === "password_sent" ||
      initialEntry.status === "verified");
  const nimLocked =
    isEdit && initialEntry != null && initialEntry.status !== "registered";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const effectiveEmail = emailLocked
      ? initialEntry?.ipb_email ?? ipbEmail
      : ipbEmail;
    const effectiveNim = nimLocked ? initialEntry?.nim ?? nim : nim;

    const result = validateRosterInput(
      {
        nim: effectiveNim,
        full_name: fullName,
        ipb_email: effectiveEmail,
      },
      existingEntries,
      isEdit && initialEntry ? { excludeId: initialEntry.id } : undefined
    );

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    onSubmit(result.normalized);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roster-form-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="roster-form-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              {isEdit ? "Edit Data Mahasiswa" : "Tambah Mahasiswa"}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {isEdit
                ? "Perbarui informasi mahasiswa pada roster."
                : "Entri baru akan dibuat dengan status Terdaftar (registered)."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {errors.general ? (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-200"
            >
              {errors.general}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="roster-nim"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              NIM
            </label>
            <input
              id="roster-nim"
              type="text"
              value={nim}
              disabled={nimLocked}
              onChange={(e) => setNim(normalizeNim(e.target.value))}
              placeholder="J0404269009"
              autoComplete="off"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:disabled:bg-slate-800"
            />
            {errors.nim ? (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.nim}
              </p>
            ) : (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Otomatis dinormalisasi ke huruf besar (1 huruf + 10 digit).
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="roster-full-name"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Nama Lengkap
            </label>
            <input
              id="roster-full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nama lengkap mahasiswa"
              autoComplete="off"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.full_name ? (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.full_name}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="roster-email"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Email IPB
            </label>
            <input
              id="roster-email"
              type="email"
              value={ipbEmail}
              disabled={emailLocked}
              onChange={(e) => setIpbEmail(e.target.value)}
              placeholder="nama@apps.ipb.ac.id"
              autoComplete="off"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:disabled:bg-slate-800"
            />
            {emailLocked ? (
              <p className="mt-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200">
                Email IPB tidak dapat diubah pada status{" "}
                <strong>{initialEntry?.status}</strong>. Gunakan fitur Reset
                Password untuk mengirim ulang kredensial.
              </p>
            ) : errors.ipb_email ? (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.ipb_email}
              </p>
            ) : (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Wajib menggunakan domain @apps.ipb.ac.id.
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {isEdit ? "Simpan Perubahan" : "Tambah ke Roster"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
