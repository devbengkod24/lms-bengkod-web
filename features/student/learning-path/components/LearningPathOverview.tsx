import { RiBookOpenLine, RiFilmLine, RiPriceTag3Line } from "@remixicon/react";
import type { DetailPathResponse } from "@/app/interface/LearningPath";

function trailerSource(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    const id = url.hostname === "youtu.be" ? url.pathname.slice(1)
      : ["www.youtube.com", "youtube.com", "www.youtube-nocookie.com"].includes(url.hostname)
        ? url.searchParams.get("v") ?? url.pathname.split("/").at(-1) : null;
    return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

export function LearningPathOverview({ detail, courseCount }: { detail: DetailPathResponse; courseCount: number }) {
  const trailer = trailerSource(detail.url_trailer);
  const description = detail.description?.trim() || detail.short_description?.trim();
  const categories = Array.from(new Set([detail.path_category?.name, detail.category].filter(Boolean)));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <section className="min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-7">
        <h2 className="!text-sm font-semibold text-ink">Deskripsi Lengkap</h2>
        <p className="mt-3 whitespace-pre-wrap !text-sm leading-relaxed text-text [overflow-wrap:anywhere] sm:!text-base">
          {description || "Deskripsi learning path belum tersedia."}
        </p>
      </section>
      <div className="min-w-0 space-y-6">
        {trailer ? (
          <iframe src={trailer} title="Video pengantar learning path" allowFullScreen loading="lazy"
            className="aspect-video w-full rounded-2xl border border-line bg-slate-950" />
        ) : (
          <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 text-center text-xs font-medium text-slate-300">
            <RiFilmLine className="size-7 text-slate-400" aria-hidden />
            <span>Trailer belum tersedia</span>
          </div>
        )}
        <dl className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {categories.length > 0 && (
            <div className="space-y-2 p-4 sm:px-5">
              <dt className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <RiPriceTag3Line className="size-4" aria-hidden /> Kategori
              </dt>
              <dd className="flex flex-wrap gap-2 [overflow-wrap:anywhere]">
                {categories.map((category) => (
                  <span key={category} className="min-w-0 rounded-md bg-navy50 px-2.5 py-1 text-xs font-semibold text-navy800">{category}</span>
                ))}
              </dd>
            </div>
          )}
          <div className="space-y-2 p-4 sm:px-5">
            <dt className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <RiBookOpenLine className="size-4" aria-hidden /> Total Kursus
            </dt>
            <dd className="text-sm font-semibold text-ink">{courseCount} kursus</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
