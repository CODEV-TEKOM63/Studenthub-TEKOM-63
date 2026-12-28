interface LoadingStateProps {
  label?: string;
  rows?: number;
}

export function LoadingState({
  label = "Memuat data...",
  rows = 3,
}: LoadingStateProps) {
  return (
    <div
      className="space-y-3 rounded-lg border border-slate-200 bg-white p-6"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-4 w-full animate-pulse rounded bg-slate-200"
          />
        ))}
      </div>
    </div>
  );
}
