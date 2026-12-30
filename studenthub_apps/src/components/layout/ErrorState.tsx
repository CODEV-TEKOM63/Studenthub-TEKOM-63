import type { ReactNode } from "react";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  action?: ReactNode;
}

export function ErrorState({
  title = "Terjadi kesalahan",
  description = "Gagal memuat data. Silakan coba lagi beberapa saat.",
  onRetry,
  action,
}: ErrorStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50 px-6 py-10 text-center"
      role="alert"
    >
      <h2 className="text-base font-semibold text-red-900">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-red-700">{description}</p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] min-w-[44px] rounded-md bg-[#00178a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#00126b] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#00178a]/40"
          >
            Coba Lagi
          </button>
        )}
        {action}
      </div>
    </div>
  );
}
