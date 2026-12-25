"use client";

import { useMemo, useRef, useState } from "react";
import type {
  AccountStatus,
  RosterCsvPreviewRow,
  RosterEntry,
  RosterFormInput,
} from "@/types/roster";
import {
  RosterConfirmDialog,
  type RosterConfirmAction,
} from "./RosterConfirmDialog";
import { RosterFormModal } from "./RosterFormModal";
import { RosterImportModal } from "./RosterImportModal";
import { RosterTable } from "./RosterTable";

interface RosterClientProps {
  initialEntries: RosterEntry[];
}

interface FeedbackMessage {
  tone: "success" | "error";
  text: string;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const STATUS_OPTIONS: { value: AccountStatus | "all"; label: string }[] = [
  { value: "all", label: "Semua Status" },
  { value: "registered", label: "Terdaftar" },
  { value: "password_sent", label: "Password Terkirim" },
  { value: "verified", label: "Terverifikasi" },
  { value: "disabled", label: "Nonaktif" },
];

export function RosterClient({ initialEntries }: RosterClientProps) {
  const [entries, setEntries] = useState<RosterEntry[]>(initialEntries);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<AccountStatus | "all">(
    "all"
  );
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const [formState, setFormState] = useState<{
    open: boolean;
    mode: "create" | "edit";
    entry: RosterEntry | null;
  }>({ open: false, mode: "create", entry: null });

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    action: RosterConfirmAction;
    entry: RosterEntry | null;
  }>({ open: false, action: "reset_password", entry: null });

  const [importOpen, setImportOpen] = useState(false);

  function captureTrigger() {
    if (document.activeElement instanceof HTMLElement) {
      triggerRef.current = document.activeElement;
    }
  }

  function restoreFocus() {
    const el = triggerRef.current;
    triggerRef.current = null;
    if (el && el.isConnected) {
      requestAnimationFrame(() => el.focus());
    }
  }

  const stats = useMemo(() => {
    const counts = {
      total: entries.length,
      registered: 0,
      password_sent: 0,
      verified: 0,
      disabled: 0,
    };
    for (const entry of entries) {
      counts[entry.status] += 1;
    }
    return counts;
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesStatus =
        statusFilter === "all" || entry.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        entry.nim.toLowerCase().includes(q) ||
        entry.full_name.toLowerCase().includes(q)
      );
    });
  }, [entries, searchQuery, statusFilter]);

  const hasActiveFilter =
    searchQuery.trim().length > 0 || statusFilter !== "all";

  function handleOpenCreate() {
    captureTrigger();
    setFormState({ open: true, mode: "create", entry: null });
  }

  function handleOpenEdit(entry: RosterEntry) {
    captureTrigger();
    setFormState({ open: true, mode: "edit", entry });
  }

  function handleOpenResetPassword(entry: RosterEntry) {
    captureTrigger();
    setConfirmState({ open: true, action: "reset_password", entry });
  }

  function handleOpenToggleActive(entry: RosterEntry) {
    captureTrigger();
    setConfirmState({
      open: true,
      action: entry.status === "disabled" ? "enable" : "disable",
      entry,
    });
  }

  function handleCloseForm() {
    setFormState({ open: false, mode: "create", entry: null });
    restoreFocus();
  }

  function handleCloseConfirm() {
    setConfirmState({ open: false, action: "reset_password", entry: null });
    restoreFocus();
  }

  function handleCloseImport() {
    setImportOpen(false);
    restoreFocus();
  }

  function handleSubmitForm(data: RosterFormInput) {
    if (formState.mode === "create") {
      const newEntry: RosterEntry = {
        id: `roster-${Date.now()}`,
        nim: data.nim,
        full_name: data.full_name,
        ipb_email: data.ipb_email,
        status: "registered",
        status_before_disabled: null,
        password_sent_at: null,
        password_expires_at: null,
        verified_at: null,
        created_at: new Date().toISOString(),
      };
      setEntries((prev) => [newEntry, ...prev]);
      setFeedback({
        tone: "success",
        text: `Berhasil menambahkan ${data.nim} (${data.full_name}) dengan status Terdaftar.`,
      });
    } else if (formState.entry) {
      const targetId = formState.entry.id;
      setEntries((prev) =>
        prev.map((item) =>
          item.id === targetId
            ? {
                ...item,
                full_name: data.full_name,
                ipb_email: data.ipb_email,
              }
            : item
        )
      );
      setFeedback({
        tone: "success",
        text: `Perubahan untuk ${data.nim} berhasil disimpan (mock).`,
      });
    }

    handleCloseForm();
  }

  function handleConfirmAction(
    action: RosterConfirmAction,
    target: RosterEntry
  ) {
    const now = new Date();
    const nowIso = now.toISOString();

    if (action === "reset_password") {
      if (target.status === "disabled") {
        setFeedback({
          tone: "error",
          text: `Reset password ditolak untuk ${target.nim}: akun berstatus Nonaktif.`,
        });
        handleCloseConfirm();
        return;
      }

      const expiresIso = new Date(now.getTime() + SEVEN_DAYS_MS).toISOString();
      setEntries((prev) =>
        prev.map((item) =>
          item.id === target.id
            ? {
                ...item,
                status: "password_sent",
                password_sent_at: nowIso,
                password_expires_at: expiresIso,
              }
            : item
        )
      );
      setFeedback({
        tone: "success",
        text: `Reset password berhasil disimulasikan untuk ${target.nim}. Status diubah ke Password Terkirim (berlaku 7 hari).`,
      });
    } else if (action === "disable") {
      if (target.status === "disabled") {
        handleCloseConfirm();
        return;
      }

      const previousStatus = target.status;
      setEntries((prev) =>
        prev.map((item) =>
          item.id === target.id
            ? {
                ...item,
                status_before_disabled: previousStatus,
                status: "disabled",
              }
            : item
        )
      );
      setFeedback({
        tone: "success",
        text: `Akun ${target.nim} dinonaktifkan (mock). Status sebelumnya (${previousStatus}) tersimpan di status_before_disabled.`,
      });
    } else if (action === "enable") {
      if (!target.status_before_disabled) {
        setFeedback({
          tone: "error",
          text: `Gagal mengaktifkan kembali ${target.nim}: snapshot status_before_disabled kosong.`,
        });
        handleCloseConfirm();
        return;
      }

      const restoredStatus = target.status_before_disabled;
      setEntries((prev) =>
        prev.map((item) =>
          item.id === target.id
            ? {
                ...item,
                status: restoredStatus,
                status_before_disabled: null,
              }
            : item
        )
      );
      setFeedback({
        tone: "success",
        text: `Akun ${target.nim} diaktifkan kembali (mock). Status dipulihkan ke ${restoredStatus}.`,
      });
    }

    handleCloseConfirm();
  }

  function handleConfirmImport(
    validRows: RosterCsvPreviewRow[],
    summary: { valid: number; invalid: number }
  ) {
    const now = new Date().toISOString();
    const newEntries: RosterEntry[] = validRows.map((row, idx) => ({
      id: `roster-csv-${Date.now()}-${idx}`,
      nim: row.nim,
      full_name: row.full_name,
      ipb_email: row.ipb_email,
      status: "registered",
      status_before_disabled: null,
      password_sent_at: null,
      password_expires_at: null,
      verified_at: null,
      created_at: now,
    }));

    setEntries((prev) => [...newEntries, ...prev]);
    handleCloseImport();
    setFeedback({
      tone: "success",
      text: `Impor CSV selesai (mock): ${summary.valid} berhasil didaftarkan, ${summary.invalid} gagal validasi.`,
    });
  }

  function handleResetFilters() {
    setSearchQuery("");
    setStatusFilter("all");
  }

  return (
    <div className="space-y-6">
      {/* Feedback banner */}
      {feedback ? (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={
            feedback.tone === "error"
              ? "flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-200"
              : "flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-200"
          }
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup notifikasi"
            className={
              feedback.tone === "error"
                ? "rounded p-1 text-rose-700 hover:bg-rose-100 dark:text-rose-300 dark:hover:bg-rose-900/60"
                : "rounded p-1 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
            }
          >
            ✕
          </button>
        </div>
      ) : null}

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {stats.total}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Terdaftar
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-700 dark:text-slate-200">
            {stats.registered}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-amber-700 dark:text-amber-300">
            Password Terkirim
          </p>
          <p className="mt-1 text-2xl font-semibold text-amber-700 dark:text-amber-300">
            {stats.password_sent}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-emerald-700 dark:text-emerald-300">
            Terverifikasi
          </p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700 dark:text-emerald-300">
            {stats.verified}
          </p>
        </div>
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:col-span-1 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-rose-700 dark:text-rose-300">Nonaktif</p>
          <p className="mt-1 text-2xl font-semibold text-rose-700 dark:text-rose-300">
            {stats.disabled}
          </p>
        </div>
      </div>

      {/* Toolbar: Search, Status Filter, Actions */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 sm:max-w-sm">
            <label htmlFor="roster-search" className="sr-only">
              Cari NIM atau nama mahasiswa
            </label>
            <input
              id="roster-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari NIM atau nama..."
              className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="sm:w-52">
            <label htmlFor="roster-status-filter" className="sr-only">
              Filter status
            </label>
            <select
              id="roster-status-filter"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as AccountStatus | "all")
              }
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              captureTrigger();
              setImportOpen(true);
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Impor CSV
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            + Tambah Mahasiswa
          </button>
        </div>
      </div>

      {/* Table */}
      <RosterTable
        entries={filteredEntries}
        totalCount={entries.length}
        hasActiveFilter={hasActiveFilter}
        onEdit={handleOpenEdit}
        onResetPassword={handleOpenResetPassword}
        onToggleActive={handleOpenToggleActive}
        onResetFilters={handleResetFilters}
      />

      {/* Add / Edit modal */}
      {formState.open ? (
        <RosterFormModal
          mode={formState.mode}
          initialEntry={formState.entry}
          existingEntries={entries}
          onClose={handleCloseForm}
          onSubmit={handleSubmitForm}
        />
      ) : null}

      {/* CSV Import modal */}
      {importOpen ? (
        <RosterImportModal
          existingEntries={entries}
          onClose={handleCloseImport}
          onConfirmImport={handleConfirmImport}
        />
      ) : null}

      {/* Confirmation dialog (REQ-07 & REQ-08) */}
      {confirmState.open && confirmState.entry ? (
        <RosterConfirmDialog
          action={confirmState.action}
          entry={confirmState.entry}
          onCancel={handleCloseConfirm}
          onConfirm={handleConfirmAction}
        />
      ) : null}
    </div>
  );
}
