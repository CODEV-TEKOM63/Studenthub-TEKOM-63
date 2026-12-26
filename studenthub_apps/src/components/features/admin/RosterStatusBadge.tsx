import type { AccountStatus } from "@/types/roster";

const STATUS_META: Record<
  AccountStatus,
  { label: string; className: string; dotClassName: string }
> = {
  registered: {
    label: "Terdaftar",
    className:
      "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200",
    dotClassName: "bg-slate-500",
  },
  password_sent: {
    label: "Password Terkirim",
    className:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200",
    dotClassName: "bg-amber-500",
  },
  verified: {
    label: "Terverifikasi",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-200",
    dotClassName: "bg-emerald-500",
  },
  disabled: {
    label: "Nonaktif",
    className:
      "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-200",
    dotClassName: "bg-rose-500",
  },
};

export function RosterStatusBadge({ status }: { status: AccountStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${meta.className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${meta.dotClassName}`}
        aria-hidden="true"
      />
      {meta.label}
    </span>
  );
}
