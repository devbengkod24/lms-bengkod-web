import type { DetailTab, LearningPathInfo } from "../../types";

interface LearningPathHeroProps {
  info: LearningPathInfo;
  itemCount: number | null;
  activeTab: DetailTab;
  onTabChange: (tab: DetailTab) => void;
}

export function LearningPathHero({ info, itemCount, activeTab, onTabChange }: LearningPathHeroProps) {
  return (
    <div className="rounded-2xl overflow-hidden shadow-sm border border-slate-200/70 bg-white">
      {/* Banner Background */}
      <div
        className="relative bg-cover bg-center bg-no-repeat px-6 sm:px-8 py-7 flex flex-col sm:flex-row gap-6 items-center overflow-hidden"
        style={{
          backgroundImage: info.background_image
            ? `url(${info.background_image})`
            : "linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%)",
          minHeight: "180px",
        }}
      >
        {/* Subtle backdrop overlay */}
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"></div>

        {/* Thumbnail */}
        <div className="relative w-36 h-28 sm:w-44 sm:h-32 rounded-xl overflow-hidden flex-shrink-0 bg-white/10 border border-white/20 shadow-md flex items-center justify-center backdrop-blur-md">
          <img
            src={info.image || "/gambar-kosong.png"}
            alt={info.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Hero Body */}
        <div className="relative flex-1 min-w-0 text-center sm:text-left">
          {/* Path Category Badge (Atas Judul) */}
          {info.path_category?.name && (
            <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-normal bg-white/20 text-white backdrop-blur-md border border-white/30 mb-2">
              {info.path_category.name}
            </span>
          )}
          <h1 className="text-xl sm:text-2xl font-normal text-white mb-2 leading-tight">
            {info.name}
          </h1>
          {info.short_description && (
            <p className="text-sm font-normal text-white/85 mb-3 line-clamp-2 leading-relaxed">
              {info.short_description}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-white/90 text-xs font-normal">
            {info.author && (
              <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-lg backdrop-blur-sm border border-white/10">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                </svg>
                {info.author}
              </span>
            )}
            <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-lg backdrop-blur-sm border border-white/10">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              {itemCount ?? "–"} Kursus
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-t border-slate-100 px-4 sm:px-6">
                  <button
          onClick={() => onTabChange("detail")}
          className={`px-5 py-3 text-sm flex items-center gap-2 border-b-2 transition-all duration-200 ${
            activeTab === "detail"
              ? "text-[#1E3A8A] border-[#1E3A8A] font-medium"
              : "text-slate-500 border-transparent hover:text-slate-800 font-normal"
          }`}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
          </svg>
          Detail Path
        </button>
        <button
          onClick={() => onTabChange("items")}
          className={`px-5 py-3 text-sm flex items-center gap-2 border-b-2 transition-all duration-200 ${
            activeTab === "items"
              ? "text-[#1E3A8A] border-[#1E3A8A] font-medium"
              : "text-slate-500 border-transparent hover:text-slate-800 font-normal"
          }`}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <line x1="8" y1="6" x2="21" y2="6" />
            <line x1="8" y1="12" x2="21" y2="12" />
            <line x1="8" y1="18" x2="21" y2="18" />
            <line x1="3" y1="6" x2="3.01" y2="6" />
            <line x1="3" y1="12" x2="3.01" y2="12" />
            <line x1="3" y1="18" x2="3.01" y2="18" />
          </svg>
          List Kursus
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-normal ${
              activeTab === "items"
                ? "bg-blue-50 text-[#1E3A8A] border border-blue-100"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {itemCount ?? "–"}
          </span>
        </button>
      </div>
    </div>
  );
}
