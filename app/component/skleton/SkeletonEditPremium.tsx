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
      <Bar className="h-7 w-64" />
      <Bar className="h-6 w-24 rounded-full" />
    </div>
    <Bar className="h-4 w-3/4 mt-2" />
    <Bar className="h-4 w-2/3 mt-1" />
  </div>
);

export default function SkeletonEditPremium() {
  return (
    <div className="w-full max-w-5xl">
      <Header />

      <div className="bg-white border border-gray-200 rounded-[12px] p-4 sm:p-6 shadow-sm">
        {/* Baris 1: Nama Kelas | Jam Mulai */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>div]:mb-0">
          <FieldRow />
          <FieldRow />
        </div>

        {/* Baris 2: Path | Jam Selesai */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 [&>div]:mb-0">
          <FieldRow />
          <FieldRow />
        </div>

        {/* Baris 3: Kategori | Dosen */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 [&>div]:mb-0">
          <FieldRow />
          <FieldRow />
        </div>

        {/* Baris 4: Hari | Ruang */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 [&>div]:mb-0">
          <FieldRow />
          <FieldRow />
        </div>

        {/* Baris 5: Kuota | Tanggal Mulai */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 [&>div]:mb-0">
          <FieldRow />
          <FieldRow />
        </div>

        {/* Baris 6: Start Class | End Class */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 [&>div]:mb-0">
          <FieldRow />
          <FieldRow />
        </div>

        {/* Baris 7: Max Absent | Total Sesi */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 [&>div]:mb-0">
          <FieldRow />
          <FieldRow />
        </div>

        {/* Baris 8: Persentase (Tugas, UTS, UAS) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 [&>div]:mb-0">
          <FieldRow />
          <FieldRow />
          <FieldRow />
        </div>

        {/* Baris 9: Course %, Assignment % */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 [&>div]:mb-0">
          <FieldRow />
          <FieldRow />
        </div>

        {/* Section Asisten */}
        <div className="md:col-span-2 mt-4">
          <Bar className="h-3 w-20 mb-2" />
          <div className="border border-gray-300 rounded-md p-3 bg-gray-50">
            <Bar className="h-10 w-full rounded-md mb-3" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 p-2 bg-white rounded border border-gray-200"
                >
                  <Bar className="w-4 h-4 rounded-sm" />
                  <Bar className="h-4 flex-1" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Deskripsi */}
        <div className="md:col-span-2 mt-4">
          <Bar className="h-4 w-28 mb-2" />
          <Bar className="h-24 w-full rounded-lg" />
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
          <Bar className="h-10 w-24 rounded-lg" />
          <Bar className="h-10 w-44 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
