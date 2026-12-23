import Link from "next/link";
import type { ReactNode } from "react";
import { RiDeleteBinLine, RiEditLine, RiFolderOpenLine, RiImageLine } from "@remixicon/react";
import { rowNumber } from "../../utils/pathCategoryList";
import type { LoadErrorKind, PathCategory } from "../../types";
import { ImageThumbnail } from "../../../shared/ImageThumbnail";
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
  querySuffix: string;
  categoryData?: PathCategory[];
  isLoading: boolean;
  loadError: LoadErrorKind | null;
  searching: boolean;
  currentPage: number;
  pageSize: number;
  onDelete: (id: number, title: string) => void;
  onRetry: () => void;
}

const action =
  "inline-grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700";

const messageRow = (content: ReactNode) => (
  <tr>
    <td colSpan={4} className="px-5 py-14 text-center text-sm text-slate-500">{content}</td>
  </tr>
);

export function PathCategoryTable({
  querySuffix, categoryData, isLoading, loadError, searching, currentPage, pageSize, onDelete, onRetry,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table aria-label="Daftar kategori learning path" aria-busy={isLoading}
        className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-y border-line bg-slate-50 text-[13px] text-ink">
          <tr className="h-11 [&>th]:font-semibold">
            <th scope="col" className="w-16 pl-5">No</th>
            <th scope="col" className="w-[34%]">Nama kategori</th>
            <th scope="col">Deskripsi</th>
            <th scope="col" className="w-28 pr-5 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className={isLoading && categoryData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          {loadError ? (
            messageRow(
              <LoadErrorNotice kind={loadError} {...LOAD_ERROR_COPY[loadError]} busy={isLoading} onRetry={onRetry} />,
            )
          ) : isLoading && !categoryData ? (
            messageRow(<span role="status">Memuat data kategori learning path...</span>)
          ) : !categoryData?.length ? (
            messageRow(
              <div className="flex flex-col items-center gap-2">
                <RiFolderOpenLine size={40} aria-hidden className="text-slate-300" />
                <p className="font-semibold text-ink">
                  {searching ? "Tidak ada kategori yang cocok" : "Belum ada kategori learning path"}
                </p>
                <p>{searching ? "Coba kata kunci lain." : "Tambahkan kategori pertama lewat tombol di kanan atas."}</p>
              </div>,
            )
          ) : (
            categoryData.map((category, index) => (
              <tr key={category.id} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70">
                <td className="py-4 pl-5 text-slate-500">{rowNumber(currentPage, pageSize, index)}</td>
                <th scope="row" className="py-4 pr-4 font-semibold text-ink [overflow-wrap:anywhere]">
                  <div className="flex items-center gap-3">
                    <div className="relative grid h-9 w-16 shrink-0 place-items-center overflow-hidden rounded-md border border-line bg-navy50">
                      <ImageThumbnail src={category.image_url}
                        fallback={<RiImageLine size={16} aria-hidden className="text-slate-400" />} />
                    </div>
                    <span className="min-w-0">{category.name}</span>
                  </div>
                </th>
                <td className="py-4 pr-4 text-text [overflow-wrap:anywhere]">
                  {category.description || <span className="text-slate-400">Tanpa deskripsi</span>}
                </td>
                <td className="py-4 pr-5">
                  <div className="flex justify-end gap-1.5">
                    <Link href={`kategori-learning-path/${category.id}/edit${querySuffix}`} aria-label={`Edit kategori ${category.name}`}
                      className={`${action} border-line text-slate-600 hover:border-navy100 hover:bg-navy50 hover:text-navy800`}>
                      <RiEditLine size={16} aria-hidden />
                    </Link>
                    <button type="button" aria-label={`Hapus kategori ${category.name}`}
                      onClick={() => onDelete(category.id, category.name || "Kategori Learning Path")}
                      className={`${action} border-red-200 text-red-600 hover:bg-red-50`}>
                      <RiDeleteBinLine size={16} aria-hidden />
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
