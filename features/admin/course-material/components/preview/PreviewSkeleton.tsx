export function PreviewSkeleton() {
  return (
    <div className="px-4 py-5">
      <div className="mb-5">
        <div className="w-20 h-4 bg-gray-100 rounded animate-pulse mb-4" />
        <div className="w-full h-6 bg-gray-100 rounded mb-2 animate-pulse" />
        <div className="w-2/3 h-4 bg-gray-100 rounded animate-pulse" />
      </div>
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="border border-gray-100 rounded-lg p-4">
            <div className="w-16 h-3 bg-gray-100 rounded mb-4" />
            <div className="w-full h-10 bg-gray-100 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
