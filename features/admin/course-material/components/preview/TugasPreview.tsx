import { formatTugasDate as formatDate, readTugasSoal } from "../../utils/previewData";
import type { PreviewBlock, PreviewCategory } from "../../types";
import { PreviewCategoryBadge as CategoryBadge } from "./PreviewCategoryBadge";
import { TugasBlocks } from "./TugasBlocks";

interface TugasPreviewProps {
  itemId: string;
  category: PreviewCategory;
  title: string;
  startTime: string;
  deadline: string;
  blocks: PreviewBlock[];
}

export function TugasPreview({ itemId, category, title, startTime, deadline, blocks }: TugasPreviewProps) {
  const soal = readTugasSoal(itemId);

  return (
    <>
      {/* TASK HEADER - Reference Design */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <CategoryBadge type={category} />
        </div>
        <h2 className="text-2xl font-bold text-[#0F172A] mb-1">{title || "Tanpa Judul"}</h2>
        {/* Date Pills - Outlined style */}
        <div className="flex flex-wrap gap-3">
          {startTime && (
            <span className="inline-flex items-center gap-2 text-sm text-gray-600 border border-gray-300 rounded-full px-4 py-2">
              <svg className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Diberikan: {formatDate(startTime)}
            </span>
          )}
          {deadline && (
            <span className="inline-flex items-center gap-2 text-sm font-medium text-amber-700 border border-amber-300 rounded-full px-4 py-2 bg-amber-50/50">
              <svg className="w-4 h-4 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              Deadline: {formatDate(deadline)}
            </span>
          )}
        </div>
      </div>

      {/* SOAL CARD */}
      {soal && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
          <div className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400 mb-2">Soal</div>
          <p className="text-sm text-gray-800 leading-relaxed">{soal}</p>
        </div>
      )}

      {blocks.length > 0 && <TugasBlocks blocks={blocks} />}
    </>
  );
}
