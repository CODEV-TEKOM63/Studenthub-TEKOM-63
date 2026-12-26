"use client";

import { useRef, useState, type FormEvent } from "react";
import { normalizeNim, validateRosterInput } from "@/lib/validators/roster";
import type {
  RosterEntry,
  RosterFieldErrors,
  RosterFormInput,
} from "@/types/roster";
import { useDialogFocusTrap } from "./useDialogFocusTrap";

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
  const dialogRef = useRef<HTMLDivElement>(null);
  const [nim, setNim] = useState(initialEntry?.nim ?? "");
  const [fullName, setFullName] = useState(initialEntry?.full_name ?? "");
  const [ipbEmail, setIpbEmail] = useState(initialEntry?.ipb_email ?? "");
  const [errors, setErrors] = useState<RosterFieldErrors>({});

  useDialogFocusTrap(dialogRef, onClose);

  const isEdit = mode === "edit";
  // Evaluate lock rules against the underlying status even when disabled
  // so accounts cannot bypass email/NIM locks via disable -> edit -> enable.
  const effectiveStatus =
    isEdit && initialEntry
      ? initialEntry.status === "disabled"
        ? initialEntry.status_before_disabled
        : initialEntry.status
      : null;

  const emailLocked =
    isEdit &&
    initialEntry != null &&
    (effectiveStatus === null ||
      effectiveStatus === "password_sent" ||
      effectiveStatus === "verified");

  const nimLocked =
    isEdit && initialEntry != null && effectiveStatus !== "registered";

  const statusReasonLabel =
    initialEntry?.status === "disabled"
      ? initialEntry.status_before_disabled
        ? `Nonaktif (sebelumnya: ${initialEntry.status_before_disabled})`
        : "Nonaktif"
      : (initialEntry?.status ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const effectiveEmail = emailLocked
      ? (initialEntry?.ipb_email ?? ipbEmail)
      : ipbEmail;
    const effectiveNim = nimLocked ? (initialEntry?.nim ?? nim) : nim;

    const result = validateRosterInput(
      {
        nim: effectiveNim,
        full_name: fullName,
        ipb_email: effectiveEmail,
      },
      existingEntries,
      isEdit && initialEntry ? { excludeId: initialEntry.id } : undefined,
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
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-[1px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roster-form-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:max-h-[calc(100dvh-2rem)] dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6 dark:border-slate-800">
          <div>
            <h2
              id="roster-form-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              {isEdit ? "Edit Data Mahasiswa" : "Tambah Mahasiswa"}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {isEdit
                ? "Perbarui informasi mahasiswa pada roster."
                : "Entri baru akan dibuat dengan status Terdaftar."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
          noValidate
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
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
                  <strong>{statusReasonLabel}</strong>. Gunakan fitur Reset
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
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 px-5 py-3.5 sm:px-6 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {isEdit ? "Simpan Perubahan" : "Tambah ke Roster"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
