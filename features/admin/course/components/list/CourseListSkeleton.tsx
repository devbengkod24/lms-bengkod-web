export function CourseListSkeleton() {
  return (
    <div className="space-y-6">
      {/* Skeleton search bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4">
        <div className="w-full sm:w-[260px] h-10 bg-slate-100 animate-pulse rounded-xl" />
        <div className="flex gap-3">
          <div className="w-28 h-10 bg-slate-100 animate-pulse rounded-xl" />
          <div className="w-28 h-10 bg-slate-100 animate-pulse rounded-xl" />
        </div>
      </div>
      {/* Skeleton grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="w-full rounded-2xl bg-white p-4 flex flex-col gap-3 border border-slate-200/70">
            <div className="w-full h-[160px] bg-slate-100 animate-pulse rounded-xl" />
            <div className="h-4 bg-slate-100 animate-pulse rounded w-1/3 mt-2" />
            <div className="h-5 bg-slate-100 animate-pulse rounded w-3/4" />
            <div className="h-4 bg-slate-100 animate-pulse rounded w-1/2" />
            <div className="flex gap-2 mt-2">
              <div className="h-6 w-16 bg-slate-100 animate-pulse rounded-full" />
              <div className="h-6 w-16 bg-slate-100 animate-pulse rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
