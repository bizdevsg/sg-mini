type ClientAreaTransactionSkeletonProps = {
  /** Jumlah card placeholder. */
  count?: number;
  /** Teks untuk pembaca layar (mis. "Memuat posisi..."). */
  label: string;
};

const METRIC_CELLS = [0, 1, 2, 3, 4, 5];

function SkeletonBar({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block animate-pulse rounded-full bg-white/[0.07] motion-reduce:animate-none ${className}`}
    />
  );
}

/** Placeholder loading yang meniru bentuk card posisi terbuka. */
export function ClientAreaTransactionSkeleton({
  count = 3,
  label,
}: ClientAreaTransactionSkeletonProps) {
  return (
    <div className="flex flex-col gap-3" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>

      {Array.from({ length: count }, (_, index) => (
        <div
          aria-hidden="true"
          className="relative overflow-hidden rounded-3xl border border-white/8 bg-zinc-900/60 p-4 pl-5"
          key={index}
        >
          <span className="absolute inset-y-0 left-0 w-1 animate-pulse bg-yellow-500/30 motion-reduce:animate-none" />

          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="h-12 w-12 shrink-0 animate-pulse rounded-full bg-white/[0.07] motion-reduce:animate-none" />
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <SkeletonBar className="h-4 w-24" />
                  <SkeletonBar className="h-4 w-10" />
                </div>
                <SkeletonBar className="h-3 w-40" />
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <SkeletonBar className="h-2.5 w-16" />
              <SkeletonBar className="h-6 w-24" />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-2xl bg-white/[0.03] sm:grid-cols-6">
            {METRIC_CELLS.map((cell) => (
              <div className="space-y-2 bg-zinc-950/60 px-3 py-3" key={cell}>
                <SkeletonBar className="h-2 w-10" />
                <SkeletonBar className="h-3.5 w-14" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
