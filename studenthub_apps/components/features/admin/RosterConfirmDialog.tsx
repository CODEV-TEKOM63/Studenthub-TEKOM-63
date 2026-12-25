"use client";

import { useEffect, useRef } from "react";
import type { AccountStatus, RosterEntry } from "@/types/roster";
import { RosterStatusBadge } from "./RosterStatusBadge";

export type RosterConfirmAction = "reset_password" | "disable" | "enable";

interface RosterConfirmDialogProps {
  action: RosterConfirmAction;
  entry: RosterEntry;
  onCancel: () => void;
  onConfirm: (action: RosterConfirmAction, entry: RosterEntry) => void;
}

const STATUS_LABEL: Record<AccountStatus, string> = {
  registered: "Terdaftar",
  password_sent: "Password Terkirim",
  verified: "Terverifikasi",
  disabled: "Nonaktif",
};

export function RosterConfirmDialog({
  action,
  entry,
  onCancel,
  onConfirm,
}: RosterConfirmDialogProps) {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelBtnRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancel();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  const isResetBlocked =
    action === "reset_password" && entry.status === "disabled";
  const isEnableMissingSnapshot =
    action === "enable" && entry.status_before_disabled == null;
  const confirmDisabled = isResetBlocked || isEnableMissingSnapshot;

  const meta = {
    reset_password: {
      title: "Reset Password Mahasiswa",
      confirmLabel: "Reset Password",
      confirmClass:
        "bg-amber-600 text-white hover:bg-amber-700 focus-visible:outline-amber-600",
    },
    disable: {
      title: "Nonaktifkan Akun Mahasiswa",
      confirmLabel: "Nonaktifkan Akun",
      confirmClass:
        "bg-rose-600 text-white hover:bg-rose-700 focus-visible:outline-rose-600",
    },
    enable: {
      title: "Aktifkan Kembali Akun",
      confirmLabel: "Aktifkan Kembali",
      confirmClass:
        "bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:outline-emerald-600",
    },
  }[action];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roster-confirm-title"
      aria-describedby="roster-confirm-desc"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="roster-confirm-title"
            className="text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            {meta.title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup dialog konfirmasi"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            ✕
          </button>
        </div>

        {/* Target account summary */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm dark:border-slate-800 dark:bg-slate-800/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
              {entry.nim}
            </span>
            <RosterStatusBadge status={entry.status} />
          </div>
          <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">
            {entry.full_name}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {entry.ipb_email}
          </p>
        </div>

        {/* Contextual explanation */}
        <div
          id="roster-confirm-desc"
          className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300"
        >
          {action === "reset_password" ? (
            isResetBlocked ? (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-200">
                Reset password ditolak untuk akun berstatus{" "}
                <strong>Nonaktif</strong>. Aktifkan kembali akun terlebih dulu
                sebelum melakukan reset password (REQ-07).
              </p>
            ) : (
              <>
                <p>Konfirmasi pengiriman password awal baru (simulasi mock):</p>
                <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
                  <li>
                    Password awal baru dibuat acak &amp; unik (berlaku 7 hari)
                    dan dikirim ke email IPB di atas.
                  </li>
                  <li>
                    Password lama tidak berlaku lagi dan seluruh sesi aktif
                    mahasiswa akan dicabut.
                  </li>
                  <li>
                    Mahasiswa wajib mengganti password saat login berikutnya.{" "}
                    <span className="font-medium">
                      Password tidak pernah ditampilkan di UI admin.
                    </span>
                  </li>
                </ul>
              </>
            )
          ) : null}

          {action === "disable" ? (
            <>
              <p>
                Apakah Anda yakin ingin menonaktifkan akun ini (simulasi mock)?
              </p>
              <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
                <li>
                  Status saat ini (
                  <strong>{STATUS_LABEL[entry.status]}</strong>) disimpan di{" "}
                  <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">
                    status_before_disabled
                  </code>
                  .
                </li>
                <li>
                  Akses login ditolak, seluruh sesi aktif dicabut, dan pengingat
                  email/Telegram dihentikan (REQ-08).
                </li>
              </ul>
            </>
          ) : null}

          {action === "enable" ? (
            isEnableMissingSnapshot ? (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-200">
                Snapshot status sebelumnya (
                <code className="font-mono text-xs">
                  status_before_disabled
                </code>
                ) tidak tersedia. Pemulihan otomatis ditolak — silakan hubungi
                Tech Lead untuk pemulihan manual.
              </p>
            ) : (
              <>
                <p>
                  Akun akan diaktifkan kembali (simulasi mock) dan statusnya
                  dipulihkan ke:
                </p>
                <div className="pt-1">
                  <RosterStatusBadge
                    status={entry.status_before_disabled ?? "registered"}
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Nilai{" "}
                  <code className="rounded bg-slate-100 px-1 py-0.5 dark:bg-slate-800">
                    status_before_disabled
                  </code>{" "}
                  akan dikosongkan setelah akun aktif kembali (REQ-08).
                </p>
              </>
            )
          ) : null}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={confirmDisabled}
            onClick={() => onConfirm(action, entry)}
            className={`inline-flex min-h-[44px] items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 dark:disabled:bg-slate-700 dark:disabled:text-slate-400 ${meta.confirmClass}`}
          >
            {meta.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
