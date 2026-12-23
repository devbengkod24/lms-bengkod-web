import type { LearningPathInfo } from "../../types";
import { badge } from "../StatePanel";
import { ImageThumbnail } from "../../../shared/ImageThumbnail";

export function LearningPathInfoTab({ info }: { info: LearningPathInfo }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
      <div className="min-w-0 space-y-4">
        <p className="whitespace-pre-wrap break-words !text-sm leading-6 text-text">{info.description || "Belum ada deskripsi lengkap."}</p>
        {info.category && <div className="flex flex-wrap gap-2">
          {info.category.split(",").map(c => c.trim()).filter(Boolean).map((c, i) => <span key={i} className={badge}>{c}</span>)}
        </div>}
        {info.background_image && <div className="relative h-40 overflow-hidden rounded-lg bg-slate-50">
          <ImageThumbnail src={info.background_image} />
        </div>}
      </div>
      {/^https?:\/\//i.test(info.url_trailer) ? (
        <iframe className="aspect-video w-full rounded-lg border border-line"
          src={info.url_trailer.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")}
          title="Trailer" allowFullScreen />
      ) : <p className="!text-sm text-muted-foreground">Trailer belum tersedia.</p>}
    </div>
  );
}
