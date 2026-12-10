export default function CourseSectionSkeleton({ className }: { className: string }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">Memuat kategori learning path...</span>
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white motion-safe:animate-pulse"
        >
          <div className="aspect-video border-b border-slate-200 bg-slate-100" />
          <div className="space-y-3 px-4 pb-5 pt-4 sm:px-5 sm:pt-5">
            <div className="h-5 w-2/3 rounded bg-slate-200" />
            <div className="h-3 rounded bg-slate-100" />
            <div className="h-3 w-4/5 rounded bg-slate-100" />
          </div>
          <div className="flex h-[53px] items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-3 sm:px-4">
            <div className="h-3 w-1/2 rounded bg-slate-200" />
            <div className="h-3 w-14 rounded bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
