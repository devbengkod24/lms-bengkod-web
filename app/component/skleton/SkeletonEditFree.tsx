import React from "react";

const Bar = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

const FieldRow = ({ height = "h-10" }: { height?: string }) => (
  <div className="space-y-2 [&>div]:mb-0">
    <Bar className="h-3 w-24" />
    <Bar className={`${height} w-full`} />
  </div>
);

const Header = () => (
  <div className="mb-6">
    <div className="flex items-center justify-between w-full gap-3">
      <Bar className="h-7 w-56" />
      <Bar className="h-6 w-20 rounded-full" />
    </div>
    <Bar className="h-4 w-3/4 mt-2" />
    <Bar className="h-4 w-1/2 mt-1" />
  </div>
);

export default function SkeletonEditFree() {
  return (
    <div className="w-full max-w-5xl">
      <Header />

      <div className="bg-white border border-gray-200 rounded-[12px] p-4 sm:p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>div]:mb-0">
          <FieldRow />
          <FieldRow />
          <FieldRow height="h-10" />
          <FieldRow height="h-10" />
        </div>

        {/* Section Assignment */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2 mb-3">
            <Bar className="h-4 w-4" />
            <Bar className="h-4 w-24" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 [&>div]:mb-0">
            <FieldRow />
            <FieldRow />
          </div>
        </div>

        {/* Deskripsi */}
        <div className="mt-4">
          <Bar className="h-4 w-28 mb-2" />
          <Bar className="h-24 w-full rounded-lg" />
          <Bar className="h-3 w-20 mt-1" />
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
          <Bar className="h-10 w-24 rounded-lg" />
          <Bar className="h-10 w-40 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
