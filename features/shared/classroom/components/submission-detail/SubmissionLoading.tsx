import type { ModuleType } from "../../types/classroomDetail";

export function SubmissionLoading({ type }: { type: ModuleType }) {
  if (type === "QUIZ") {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <span className="text-slate-400">Memuat...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-6 space-y-6 animate-pulse">
      {/* Header Card Skeleton */}
      <div className="bg-white rounded-xl border border-neutral4 p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-200 rounded-full shrink-0"></div>
          <div className="space-y-2">
            <div className="w-48 h-5 bg-gray-200 rounded"></div>
            <div className="w-32 h-3.5 bg-gray-200 rounded"></div>
          </div>
        </div>
        <div className="w-16 h-8 bg-gray-200 rounded"></div>
      </div>

      {/* Builder Field Cards Skeleton */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="w-32 h-4 bg-gray-200 rounded"></div>
          <div className="w-20 h-5 bg-gray-200 rounded-full"></div>
        </div>
        <div className="w-full h-12 bg-gray-100 rounded-lg"></div>
        <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
          <div className="w-10 h-4 bg-gray-200 rounded"></div>
          <div className="w-16 h-8 bg-gray-200 rounded-lg"></div>
          <div className="w-16 h-4 bg-gray-200 rounded"></div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="w-28 h-4 bg-gray-200 rounded"></div>
          <div className="w-20 h-5 bg-gray-200 rounded-full"></div>
        </div>
        <div className="w-full h-24 bg-gray-100 rounded-lg"></div>
        <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
          <div className="w-10 h-4 bg-gray-200 rounded"></div>
          <div className="w-16 h-8 bg-gray-200 rounded-lg"></div>
          <div className="w-16 h-4 bg-gray-200 rounded"></div>
        </div>
      </div>
    </div>
  );
}
