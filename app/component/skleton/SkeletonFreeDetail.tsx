import React from "react";

const Bar = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

export default function SkeletonFreeDetail() {
  return (
    <div className="space-y-4">
      {/* === ClassHeader (banner biru, match ClassHeader.tsx) === */}
      <div className="rounded-[12px] border border-gray-200 overflow-hidden mt-2 shadow-[0_2px_16px_rgba(0,0,0,0.10)]">
        {/* Banner biru dengan icon + nama + badge "Free" + meta Path/Window */}
        <div
          className="px-6 py-7 flex items-center justify-between gap-4"
          style={{
            background:
              "linear-gradient(135deg, #1e3a8a 0%, #2B4EBF 60%, #3B5FC0 100%)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div className="flex items-center gap-4">
            {/* Icon gift box placeholder */}
            <Bar className="w-14 h-14 rounded-xl bg-white/10" />
            <div className="space-y-2">
              {/* Nama kelas + badge "Free" */}
              <div className="flex items-center gap-2">
                <Bar className="h-5 w-56 bg-white/20" />
                <Bar className="h-5 w-14 rounded-full bg-white/20" />
              </div>
              {/* Meta: Path • Window */}
              <Bar className="h-4 w-72 bg-white/15" />
            </div>
          </div>
        </div>
        {/* Deskripsi */}
        <div className="px-6 py-5 bg-white border-b border-gray-200 space-y-2">
          <Bar className="h-4 w-full" />
          <Bar className="h-4 w-3/4" />
        </div>
      </div>

      {/* === Kursus Tersedia Skeleton === */}
      <div className="mt-4">
        <div>
          <h3 className="inline-flex gap-2 bg-blue-100 text-blue-600 items-center py-1.5 px-6 text-base rounded-t-[8px] animate-pulse">
            <Bar className="w-4 h-4 bg-blue-200" />
            <Bar className="h-4 w-28 bg-blue-200" />
          </h3>

          <div className="flex-1 pt-3 px-2 pb-2 border rounded-b-[12px] rounded-tr-[12px] bg-white">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex flex-col overflow-hidden rounded-[12px] border border-gray-200 bg-white p-2">
                  <div className="aspect-video w-full rounded-[8px] bg-gray-200 animate-pulse" />
                  <div className="p-2 space-y-1">
                    <Bar className="h-3 w-5/6 mx-auto" />
                    <Bar className="h-2.5 w-2/3 mx-auto" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* === Tabs + Section content (no top 2-column grid untuk Free) === */}
      <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-4 border rounded-[8px] flex flex-col gap-2">
        {/* Tabs: Mahasiswa, Kursus, Informasi (3 tabs) */}
        <div className="flex gap-2 border-b overflow-x-auto scrollbar-hide">
          <div className="flex flex-nowrap">
            {["Mahasiswa", "Informasi"].map((label) => (
              <div key={label} className="px-4 py-2 whitespace-nowrap">
                <Bar className="h-4 w-20" />
              </div>
            ))}
          </div>
        </div>

        {/* Tab Content (default = Mahasiswa table, no Tugas/UTS/UAS) */}
        <article className="mt-4 mx-auto w-full">
          <section className="px-2 lg:px-4 py-4 w-full bg-slate-50 rounded-b-lg rounded-tr-lg space-y-4">
            {/* Header: judul + deskripsi + search/action bar */}
            <div className="flex flex-row justify-between items-center mb-2">
              <div className="space-y-1.5">
                <Bar className="h-5 w-40" />
                <Bar className="h-3 w-56" />
              </div>
              <div className="flex gap-2">
                <Bar className="h-9 w-48 rounded-lg" />
                <Bar className="h-9 w-40 rounded-lg" />
              </div>
            </div>

            {/* Tabel Mahasiswa (5 kolom: No, Nama, NIM, Nilai Akhir, Aksi) */}
            <div className="bg-white rounded-[12px] shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-[#F0F5FE]">
                  <tr>
                    {["w-[5%]", "w-[25%]", "w-[20%]", "w-[15%]", "w-[15%]"].map(
                      (w, i) => (
                        <th key={i} className="px-6 py-4 text-left">
                          <Bar className={`h-3 ${w}`} />
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4, 5].map((row) => (
                    <tr
                      key={row}
                      className="border-b border-gray-100"
                    >
                      {/* No */}
                      <td className="px-6 py-4">
                        <Bar className="h-3 w-4" />
                      </td>
                      {/* Nama + Semester */}
                      <td className="px-6 py-4">
                        <div className="space-y-1.5">
                          <Bar className="h-3 w-32" />
                          <Bar className="h-2.5 w-20" />
                        </div>
                      </td>
                      {/* NIM */}
                      <td className="px-6 py-4">
                        <Bar className="h-3 w-24" />
                      </td>
                      {/* Nilai Akhir (big, bold) */}
                      <td className="px-6 py-4 text-center">
                        <Bar className="h-5 w-12 mx-auto" />
                      </td>
                      {/* Aksi */}
                      <td className="px-6 py-4">
                        <div className="flex gap-1.5 justify-end">
                          <Bar className="h-7 w-20 rounded-md" />
                          <Bar className="h-7 w-7 rounded-md" />
                          <Bar className="h-7 w-7 rounded-md" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
