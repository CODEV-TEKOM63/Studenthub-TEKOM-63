"use client";

export type TaskListStateProps =
  { state: "loading" | "empty" } | { state: "error"; onRetry: () => void };

const panel =
  "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

export function TaskListState(props: TaskListStateProps) {
  if (props.state === "error") {
    return (
      <div className={`${panel} py-10 text-center`}>
        <p
          role="alert"
          className="mb-4 font-semibold text-rose-800 dark:text-rose-200"
        >
          Gagal memuat tugas.
        </p>
        <button
          type="button"
          onClick={() => props.onRetry()}
          className="min-h-11 min-w-11 cursor-pointer rounded-lg bg-indigo-700 px-5 py-2 font-semibold text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div role="status" className={panel}>
      {props.state === "loading" ? (
        <>
          <p className="text-sm font-medium">Memuat tugas...</p>
          <div
            aria-hidden="true"
            className="mt-4 space-y-3 motion-safe:animate-pulse"
          >
            <div className="flex justify-between">
              <div className="h-5 w-1/3 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-5 w-1/4 rounded-full bg-slate-200 dark:bg-slate-700" />
            </div>
            <div className="h-6 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="ml-auto h-11 rounded-lg bg-slate-200 sm:w-40 dark:bg-slate-700" />
          </div>
        </>
      ) : (
        <p className="py-8 text-center font-medium">
          Tidak ada tugas dalam 7 hari ke depan
        </p>
      )}
    </div>
  );
}
