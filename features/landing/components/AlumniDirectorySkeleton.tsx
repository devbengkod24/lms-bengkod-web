export default function AlumniDirectorySkeleton({ className }: { className: string }) {
  return (
    <div role="status" className={className} aria-busy="true">
      <span className="sr-only">Memuat direktori alumni...</span>
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex items-center gap-4 border-b border-slate-200 py-5 motion-safe:animate-pulse md:gap-5 md:py-6"
        >
          <span className="h-14 w-14 shrink-0 rounded-lg bg-slate-100 md:h-[72px] md:w-[72px]" />
          <div className="w-full max-w-[16rem] space-y-2">
            <span className="block h-4 w-2/3 rounded bg-slate-200" />
            <span className="block h-3 w-full rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
