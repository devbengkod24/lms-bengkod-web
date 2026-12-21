export function PreviewSkeleton() {
  return (
    <div role="status" className="overflow-hidden rounded-xl border border-line bg-white p-4 md:p-6">
      <span className="sr-only">Memuat pratinjau...</span>
      <div aria-hidden className="space-y-4">
        <div className="h-6 w-2/3 animate-pulse rounded bg-slate-100" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-lg border border-line p-4">
            <div className="mb-4 h-3 w-16 rounded bg-slate-100" />
            <div className="h-10 w-full rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
