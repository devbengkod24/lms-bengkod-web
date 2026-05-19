import React from "react";

const Skeleton = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-neutral5 rounded ${className}`} />
);

export default function SkeletonSectionPage() {
  return (
    <div className="lg:max-w-screen-xl">
      {/* Header Section */}
      <div className="flex flex-column sm:flex-row flex-wrap space-y-4 sm:space-y-0 items-center justify-between pb-4">
        <Skeleton className="h-6 w-32" />
        <div className="flex gap-2">
          <Skeleton className="h-10 w-28 rounded-lg" />
          <Skeleton className="h-10 w-44 rounded-lg hidden" />
        </div>
      </div>

      {/* Drag Drop Table Structure */}
      <div className="w-full text-sm text-left rtl:text-right text-neutral3 rounded-lg overflow-hidden">
        {/* Table Header */}
        <div className="flex flex-row text-sm text-neutral2 bg-neutral5">
          <div className="w-8"></div>
          <div className="w-full px-6 py-3">
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="w-80 px-6 py-3">
            <Skeleton className="h-4 w-24" />
          </div>
        </div>

        {/* Section Row - Level 1 */}
        <div className="w-full flex flex-col bg-white border rounded pl-4">
          <div className="flex flex-row items-center">
            {/* Drag Handle */}
            <div className="w-8 flex flex-row items-center">
              <Skeleton className="w-6 h-6 rounded" />
            </div>

            {/* Section Name */}
            <div className="w-full px-6 py-4 flex flex-row items-center gap-2">
              <Skeleton className="w-5 h-5 rounded" />
              <Skeleton className="h-5 w-48" />
            </div>

            {/* Section Actions */}
            <div className="px-6 py-4 flex gap-2 ml-auto">
              <Skeleton className="w-8 h-8 rounded-md" />
              <Skeleton className="w-8 h-8 rounded-md" />
              <Skeleton className="w-8 h-8 rounded-md" />
              <Skeleton className="w-8 h-8 rounded-md" />
            </div>
          </div>

          {/* Expanded Content - Sub Sections (Level 2) */}
          <div className="px-10 pb-4">
            {/* Sub Section Row */}
            <div className="mb-4 mx-auto w-full text-sm text-left rtl:text-right text-neutral3 rounded-lg overflow-hidden">
              <div className="flex flex-row items-center bg-neutral5 border rounded border-b">
                <div className="w-6"></div>
                <div className="w-full px-6 py-3 flex flex-row items-center gap-2">
                  <Skeleton className="w-5 h-5 rounded" />
                  <Skeleton className="h-4 w-40" />
                </div>
                <div className="px-6 py-3 flex gap-2">
                  <Skeleton className="w-7 h-7 rounded-md" />
                  <Skeleton className="w-7 h-7 rounded-md" />
                  <Skeleton className="w-7 h-7 rounded-md" />
                </div>
              </div>

              {/* Sub Sub Sections (Level 3) */}
              <div className="ml-6 border-l-2 border-neutral4 pl-4 mt-2">
                {/* Sub Sub Section Row */}
                <div className="mb-3 bg-neutral5 rounded p-3">
                  <div className="flex items-center gap-2 py-2 px-3 bg-neutral4 rounded">
                    <Skeleton className="h-4 w-36" />
                    <div className="flex gap-1 ml-auto">
                      <Skeleton className="w-6 h-6 rounded-md" />
                      <Skeleton className="w-6 h-6 rounded-md" />
                    </div>
                  </div>

                  {/* Items inside Sub Sub Section */}
                  <div className="space-y-1 mt-2">
                    {[1, 2].map((i) => (
                      <div key={i} className="flex items-center gap-2 p-2 bg-neutral6 rounded border">
                        <Skeleton className="w-2 h-2 rounded-full" />
                        <Skeleton className="h-4 w-40 flex-1" />
                        <Skeleton className="h-3 w-16" />
                        <div className="flex gap-1">
                          <Skeleton className="w-5 h-5 rounded-md" />
                          <Skeleton className="w-5 h-5 rounded-md" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Another Sub Sub Section Row */}
                <div className="mb-3 bg-neutral5 rounded p-3">
                  <div className="flex items-center gap-2 py-2 px-3 bg-neutral4 rounded">
                    <Skeleton className="h-4 w-32" />
                    <div className="flex gap-1 ml-auto">
                      <Skeleton className="w-6 h-6 rounded-md" />
                      <Skeleton className="w-6 h-6 rounded-md" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Another Sub Section Row */}
            <div className="mb-4 mx-auto w-full text-sm text-left rtl:text-right text-neutral3 rounded-lg overflow-hidden">
              <div className="flex flex-row items-center bg-neutral5 border rounded border-b">
                <div className="w-6"></div>
                <div className="w-full px-6 py-3 flex flex-row items-center gap-2">
                  <Skeleton className="w-5 h-5 rounded" />
                  <Skeleton className="h-4 w-44" />
                </div>
                <div className="px-6 py-3 flex gap-2">
                  <Skeleton className="w-7 h-7 rounded-md" />
                  <Skeleton className="w-7 h-7 rounded-md" />
                  <Skeleton className="w-7 h-7 rounded-md" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Another Section Row - Level 1 */}
        <div className="w-full flex flex-col bg-white border rounded pl-4 mt-4">
          <div className="flex flex-row items-center">
            {/* Drag Handle */}
            <div className="w-8 flex flex-row items-center">
              <Skeleton className="w-6 h-6 rounded" />
            </div>

            {/* Section Name */}
            <div className="w-full px-6 py-4 flex flex-row items-center gap-2">
              <Skeleton className="w-5 h-5 rounded" />
              <Skeleton className="h-5 w-56" />
            </div>

            {/* Section Actions */}
            <div className="px-6 py-4 flex gap-2">
              <Skeleton className="w-8 h-8 rounded-md" />
              <Skeleton className="w-8 h-8 rounded-md" />
              <Skeleton className="w-8 h-8 rounded-md" />
              <Skeleton className="w-8 h-8 rounded-md" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}