import Link from "next/link";
import type { ReactNode } from "react";
import { rowNumber } from "../../utils/pathCategoryList";
import type { LoadErrorKind, PathCategory } from "../../types";
import { DeleteIcon, EditIcon, EmptyIcon } from "../icons";
import { LoadErrorNotice } from "../LoadErrorNotice";

const LOAD_ERROR_COPY: Record<LoadErrorKind, { title: string; description: string }> = {
  connection: {
    title: "Koneksi terputus",
    description:
      "Server tidak bisa dihubungi, jadi daftar kategori belum termuat. Ini bukan berarti belum ada kategori. Periksa koneksi internet, lalu coba lagi.",
  },
  other: {
    title: "Daftar kategori tidak berhasil dimuat",
    description:
      "Server bermasalah atau akun ini tidak punya akses. Ini bukan berarti belum ada kategori. Coba lagi, atau muat ulang halaman.",
  },
};

interface Props {
  categoryData?: PathCategory[];
  isLoading: boolean;
  loadError: LoadErrorKind | null;
  currentPage: number;
  pageSize: number;
  onDelete: (id: number, title: string) => void;
  onRetry: () => void;
}

const messageRow = (content: ReactNode) => (
  <tr>
    <td colSpan={4} className="px-6 py-8 text-center text-[#888888]">
      {content}
    </td>
  </tr>
);

export function PathCategoryTable({
  categoryData, isLoading, loadError, currentPage, pageSize, onDelete, onRetry,
}: Props) {
  return (
    <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
      <table className="min-w-full text-sm">
        <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
          <tr className="text-center">
            <th className="px-6 py-4 text-left font-medium w-16">No</th>
            <th className="px-6 py-4 text-left font-medium min-w-[250px]">Nama Kategori</th>
            <th className="px-6 py-4 text-left font-medium min-w-[300px]">Deskripsi</th>
            <th className="px-6 py-4 text-center font-medium min-w-[120px]">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {loadError ? (
            messageRow(
              <LoadErrorNotice kind={loadError} {...LOAD_ERROR_COPY[loadError]} busy={isLoading} onRetry={onRetry} />,
            )
          ) : isLoading || !categoryData ? (
            messageRow(<p>Memuat data kategori learning path...</p>)
          ) : categoryData.length === 0 ? (
            messageRow(
              <div className="flex flex-col items-center gap-2">
                <EmptyIcon />
                <p>Tidak ada kategori learning path tersedia</p>
              </div>,
            )
          ) : (
            categoryData.map((category, index) => (
              <tr key={category.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                <td className="px-6 py-4 text-[#888888] w-16">{rowNumber(currentPage, pageSize, index)}</td>
                <td className="px-6 py-4 min-w-[250px]">
                  <div className="text-xs flex flex-col gap-1">
                    <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">{category.name}</p>
                  </div>
                </td>
                <td className="px-6 py-4 text-[#888888] min-w-[300px] whitespace-normal break-words">
                  {category.description || "-"}
                </td>
                <td className="px-6 py-4 min-w-[120px]">
                  <div className="flex gap-1 justify-center flex-wrap">
                    <Link
                      href={`kategori-learning-path/${category.id}/edit`}
                      className="bg-yellow-500 hover:bg-yellow-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none"
                    >
                      <EditIcon />
                    </Link>
                    <button
                      onClick={() => onDelete(category.id, category.name || "Kategori Learning Path")}
                      className="bg-red-500 hover:bg-red-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-500/50 focus:outline-none inline-flex items-center justify-center"
                      title="Hapus Kategori"
                    >
                      <DeleteIcon />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
