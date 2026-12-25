"use client";

import type { RosterEntry } from "@/types/roster";
import { RosterStatusBadge } from "./RosterStatusBadge";

interface RosterTableProps {
  entries: RosterEntry[];
  totalCount: number;
  hasActiveFilter: boolean;
  onEdit: (entry: RosterEntry) => void;
  onResetPassword: (entry: RosterEntry) => void;
  onToggleActive: (entry: RosterEntry) => void;
  onResetFilters: () => void;
}

export function RosterTable({
  entries,
  totalCount,
  hasActiveFilter,
  onEdit,
  onResetPassword,
  onToggleActive,
  onResetFilters,
}: RosterTableProps) {
  if (totalCount === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
        <p className="text-base font-medium text-slate-900 dark:text-slate-100">
          Belum ada mahasiswa terdaftar
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Tambahkan mahasiswa satu per satu atau impor file CSV untuk memulai.
        </p>
      </div>
    );
  }

  if (entries.length === 0 && hasActiveFilter) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-base font-medium text-slate-900 dark:text-slate-100">
          Tidak ada data yang cocok
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Coba ubah kata kunci pencarian atau filter status.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Reset filter
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
          <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-600 uppercase dark:bg-slate-800/60 dark:text-slate-300">
            <tr>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">
                NIM
              </th>
              <th scope="col" className="px-4 py-3">
                Nama
              </th>
              <th scope="col" className="px-4 py-3">
                Email IPB
              </th>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">
                Status
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-right whitespace-nowrap"
              >
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {entries.map((entry) => (
              <tr
                key={entry.id}
                className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
              >
                <td className="px-4 py-3 font-mono text-xs font-medium text-slate-900 whitespace-nowrap sm:text-sm dark:text-slate-100">
                  {entry.nim}
                </td>
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                  {entry.full_name}
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                  {entry.ipb_email}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex flex-col items-start gap-1">
                    <RosterStatusBadge status={entry.status} />
                    {entry.status === "disabled" &&
                    entry.status_before_disabled ? (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Sebelumnya: {entry.status_before_disabled}
                      </span>
                    ) : null}
                  </div>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(entry)}
                      aria-label={`Edit ${entry.nim}`}
                      className="inline-flex min-h-[36px] items-center rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={entry.status === "disabled"}
                      onClick={() => onResetPassword(entry)}
                      aria-label={`Reset password ${entry.nim}`}
                      title={
                        entry.status === "disabled"
                          ? "Aktifkan kembali akun terlebih dulu untuk mereset password"
                          : "Kirim password awal baru (REQ-07)"
                      }
                      className="inline-flex min-h-[36px] items-center rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 transition hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-900/50 dark:disabled:border-slate-800 dark:disabled:bg-slate-800/60 dark:disabled:text-slate-500"
                    >
                      Reset Password
                    </button>
                    {entry.status === "disabled" ? (
                      <button
                        type="button"
                        onClick={() => onToggleActive(entry)}
                        aria-label={`Aktifkan kembali ${entry.nim}`}
                        className="inline-flex min-h-[36px] items-center rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-200 dark:hover:bg-emerald-900/50"
                      >
                        Aktifkan Kembali
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleActive(entry)}
                        aria-label={`Nonaktifkan ${entry.nim}`}
                        className="inline-flex min-h-[36px] items-center rounded-md border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-800 transition hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-200 dark:hover:bg-rose-900/50"
                      >
                        Nonaktifkan
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
