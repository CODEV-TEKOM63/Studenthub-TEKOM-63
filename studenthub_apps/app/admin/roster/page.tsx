import type { Metadata } from "next";
import { RosterClient } from "@/components/features/admin/RosterClient";
import { MOCK_ROSTER_ENTRIES } from "@/lib/fixtures/roster";

export const metadata: Metadata = {
  title: "Roster Mahasiswa · Admin StudentHub",
  description:
    "Pre-registrasi akun mahasiswa TEK 63 melalui input manual atau impor CSV.",
};

export default function AdminRosterPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
              Admin · S1-RAF-1
            </span>
            <span className="inline-flex rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-200">
              Mock UI (Data Fiktif)
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            Roster Mahasiswa
          </h1>
          <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Kelola daftar pra-registrasi mahasiswa TEK 63 (REQ-01, REQ-07,
            REQ-08). Tambah satu mahasiswa, impor CSV, reset password, atau
            nonaktifkan/aktifkan kembali akun dengan validasi format NIM dan
            domain email{" "}
            <code className="rounded bg-slate-200/70 px-1 py-0.5 text-xs dark:bg-slate-800">
              @apps.ipb.ac.id
            </code>
            .
          </p>
        </header>

        <RosterClient initialEntries={MOCK_ROSTER_ENTRIES} />
      </div>
    </main>
  );
}
