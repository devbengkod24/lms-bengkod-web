import React from "react";

const Skeleton = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

export default function SkeletonDetailKelas() {
  return (
    <div className="space-y-4">
      {/* Banner Header */}
      <div className="rounded-[14px] border border-gray-200 overflow-hidden mt-2 shadow-[0_2px_16px_rgba(0,0,0,0.10)]">
        <div
          className="px-6 sm:px-8 py-8 sm:py-10 flex flex-col gap-3"
          style={{
            background:
              "linear-gradient(110deg, #1B2F6E 0%, #2A4FC0 60%, #3B63E0 100%)",
          }}
        >
          <div className="flex items-start gap-4">
            <Skeleton className="w-14 h-14 rounded-xl bg-white/10" />
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Skeleton className="h-5 w-56 bg-white/20" />
                <Skeleton className="h-5 w-20 rounded-full bg-white/20" />
              </div>
              <Skeleton className="h-4 w-72 bg-white/15" />
            </div>
          </div>
        </div>
        {/* Deskripsi */}
        <div className="px-6 py-5 bg-white border-b border-gray-200 space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>

      {/* Dua Card berdampingan - Asisten & Kursus */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {/* Card Asisten */}
        <div className="bg-white rounded-[12px] border border-gray-200 p-5 flex flex-col gap-4 overflow-hidden"
          style={{ boxShadow: "0 2px 16px rgba(0,0,0,0.10)" }}>
          <Skeleton className="h-8 w-40" />
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-[8px] bg-gray-50 border border-gray-200">
                <Skeleton className="w-11 h-11 rounded-[10px]" />
                <div className="space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card Kursus */}
        <div className="bg-white rounded-[12px] border border-gray-200 p-5 flex flex-col gap-4 overflow-hidden"
          style={{ boxShadow: "0 2px 16px rgba(0,0,0,0.10)" }}>
          <Skeleton className="h-8 w-40" />
          <div className="flex gap-4 overflow-x-auto pb-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col items-center gap-2.5 flex-shrink-0 w-[100px]">
                <Skeleton className="w-[100px] h-[100px] rounded-[14px]" />
                <Skeleton className="h-3 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border border-gray-200 rounded-[12px] bg-white overflow-hidden flex flex-col"
        style={{ boxShadow: "0 2px 16px rgba(0,0,0,0.10)" }}>
        <div className="flex border-b border-gray-200 overflow-x-auto px-2">
          <div className="flex flex-nowrap">
            {["pertemuan", "mahasiswa", "penilaian", "tugas", "informasi"].map((tab) => (
              <Skeleton key={tab} className="px-4 py-3.5 h-10 w-24" />
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content - Pertemuan */}
      <div className="bg-white rounded-[12px] shadow-[0_2px_16px_rgba(0,0,0,0.10)] p-6">
        {/* Chart & Kontrak */}
        <div className="flex gap-6 flex-col-reverse md:flex-col-reverse lg:flex-row mb-6">
          <div className="lg:w-[70%] w-full bg-white shadow-lg rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <Skeleton className="h-5 w-40" />
            </div>
            <div className="p-4">
              <Skeleton className="h-[180px] w-full" />
            </div>
          </div>
          <div className="lg:w-[30%] gap-6 mb-6 flex flex-col justify-center">
            <div className="bg-white shadow-lg rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <Skeleton className="h-5 w-36" />
              </div>
              <div className="p-0">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="px-6 py-4 flex justify-between items-center">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            </div>
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white shadow-lg rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <Skeleton className="h-5 w-40" />
          </div>
          <div className="p-4">
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
