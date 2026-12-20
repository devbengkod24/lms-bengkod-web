export function AssignmentSubmissionLoading() {
  return (
    <div className="max-full mx-auto py-6 pb-28 space-y-4 animate-pulse">
      {/* Header Card Skeleton */}
      <div className="bg-white rounded-xl border border-neutral4 p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-200 rounded-full shrink-0"></div>
          <div className="space-y-1.5 min-w-0">
            <div className="w-44 h-5 bg-gray-200 rounded"></div>
            <div className="w-32 h-3.5 bg-gray-200 rounded"></div>
          </div>
        </div>
        <div className="flex items-baseline gap-1 shrink-0">
          <div className="w-10 h-8 bg-gray-200 rounded"></div>
          <div className="w-8 h-4 bg-gray-200 rounded"></div>
        </div>
      </div>

      {/* Builder Field Cards Skeleton 1 - File Upload */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="w-32 h-4 bg-gray-200 rounded"></div>
          <div className="w-24 h-5 bg-gray-200 rounded-full"></div>
        </div>
        <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-3">
          <div className="w-8 h-8 bg-gray-200 rounded-md shrink-0"></div>
          <div className="w-48 h-4 bg-gray-200 rounded"></div>
          <div className="ml-auto w-12 h-4 bg-gray-200 rounded"></div>
        </div>
        <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
          <div className="w-10 h-4 bg-gray-200 rounded"></div>
          <div className="w-16 h-8 bg-gray-200 rounded-lg"></div>
          <div className="w-16 h-4 bg-gray-200 rounded"></div>
        </div>
      </div>

      {/* Builder Field Cards Skeleton 2 - Essay Answer */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="w-24 h-4 bg-gray-200 rounded"></div>
          <div className="w-24 h-5 bg-gray-200 rounded-full"></div>
        </div>
        <div className="w-full h-24 bg-gray-50 border border-gray-200 rounded-lg p-3 space-y-2">
          <div className="w-3/4 h-4 bg-gray-200 rounded"></div>
          <div className="w-1/2 h-4 bg-gray-200 rounded"></div>
        </div>
        <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
          <div className="w-10 h-4 bg-gray-200 rounded"></div>
          <div className="w-16 h-8 bg-gray-200 rounded-lg"></div>
          <div className="w-16 h-4 bg-gray-200 rounded"></div>
        </div>
      </div>

      {/* Fixed Bottom Bar Skeleton */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end z-10">
        <div className="w-32 h-10 bg-gray-200 rounded-lg"></div>
      </div>
    </div>
  );
}
