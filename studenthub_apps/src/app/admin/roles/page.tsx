import type { Metadata } from "next";
import Link from "next/link";
import { RolesClient } from "@/components/features/admin/RolesClient";
import { MOCK_COURSE_PJS, MOCK_ROLE_USERS } from "@/lib/fixtures/courses-roles";

export const metadata: Metadata = {
  title: "Manajemen Peran · Admin StudentHub",
  description:
    "Tetapkan dan cabut peran kumulatif (Admin, PJ-Matkul, Kurator) untuk mahasiswa TEK 63.",
};

export default function AdminRolesPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              Admin
            </span>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Manajemen Peran
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Lihat, tambahkan, dan cabut peran kumulatif mahasiswa (Admin,
              PJ-Matkul, Kurator).
            </p>
          </div>
          <Link
            href="/admin/courses"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            ← Mata Kuliah &amp; PJ
          </Link>
        </header>

        <RolesClient
          initialUsers={MOCK_ROLE_USERS}
          initialAssignments={MOCK_COURSE_PJS}
        />
      </div>
    </main>
  );
}
