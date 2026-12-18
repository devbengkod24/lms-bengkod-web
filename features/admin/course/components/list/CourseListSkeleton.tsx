export function CourseListSkeleton() {
  return (
    <section className="min-w-0 text-ink">
      <h1 className="!text-2xl font-bold leading-8">Kursus</h1>
      <p role="status" className="mb-6 mt-1 !text-sm text-muted-foreground">Memuat kursus...</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-80 overflow-hidden rounded-xl border border-line bg-white">
            <div className="h-32 bg-slate-100" />
            <div className="m-4 h-5 w-2/3 rounded bg-slate-100" />
            <div className="m-4 h-4 w-1/3 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </section>
  );
}
