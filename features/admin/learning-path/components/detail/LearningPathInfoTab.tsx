import Link from "next/link";
import type { LearningPathInfo } from "../../types";

interface LearningPathInfoTabProps {
  info: LearningPathInfo;
  itemCount: number | null;
  learningPathId: number;
}

export function LearningPathInfoTab({ info, itemCount, learningPathId }: LearningPathInfoTabProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Link
          href={`${learningPathId}/edit`}
          className="inline-flex items-center gap-1.5 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-normal transition-all shadow-sm"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          Edit Learning Path
        </Link>
      </div>

      {/* 2 Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5">
        {/* Left: Description */}
        <div className="bg-white border border-slate-200/70 rounded-xl p-5 space-y-2.5">
          <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider">Deskripsi Lengkap</h3>
          <p className="text-sm font-normal text-slate-600 leading-relaxed whitespace-pre-wrap">
            {info.description || "Belum ada deskripsi lengkap."}
          </p>
        </div>

        {/* Right: Sidebar */}
        <div className="space-y-4">
          {/* YouTube Trailer */}
          <div className="bg-slate-900 rounded-xl overflow-hidden aspect-video flex flex-col items-center justify-center border border-slate-200/70 relative">
            {info.url_trailer ? (
              <iframe
                src={info.url_trailer.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")}
                title="Trailer"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            ) : (
              <div className="text-center p-4">
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-white/30 mx-auto mb-1.5"
                >
                  <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                  <line x1="7" y1="2" x2="7" y2="22" />
                  <line x1="17" y1="2" x2="17" y2="22" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <line x1="2" y1="7" x2="7" y2="7" />
                  <line x1="2" y1="17" x2="7" y2="17" />
                  <line x1="17" y1="17" x2="22" y2="17" />
                  <line x1="17" y1="7" x2="22" y2="7" />
                </svg>
                <span className="text-xs font-normal text-white/40">Trailer belum tersedia</span>
              </div>
            )}
          </div>

          {/* Info Card */}
          <div className="bg-white border border-slate-200/70 rounded-xl divide-y divide-slate-100 overflow-hidden">
            {/* Author */}
            {info.author && (
              <div className="flex items-start gap-3 px-4 py-3">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-slate-400 shrink-0 mt-0.5">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                </svg>
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Penulis</p>
                  <p className="text-sm font-normal text-slate-700 mt-0.5">{info.author}</p>
                </div>
              </div>
            )}

            {/* Category (hanya dari field category) */}
            {info.category && (
              <div className="flex items-start gap-3 px-4 py-3">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-slate-400 shrink-0 mt-0.5">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Kategori</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {info.category
                      .split(",")
                      .map((c: string) => c.trim())
                      .filter(Boolean)
                      .map((c: string, idx: number) => (
                        <span
                          key={idx}
                          className="text-xs font-normal px-2.5 py-0.5 bg-blue-50 border border-blue-100 rounded-full text-[#1E3A8A]"
                        >
                          {c}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {/* Total Kursus */}
            <div className="flex items-start gap-3 px-4 py-3">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-slate-400 shrink-0 mt-0.5">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              <div>
                <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Total Kursus</p>
                <p className="text-sm font-normal text-slate-700 mt-0.5">{itemCount ?? "–"} kursus</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
