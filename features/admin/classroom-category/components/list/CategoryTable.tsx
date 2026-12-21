import Link from "next/link";
import { RiDeleteBinLine, RiEditLine } from "@remixicon/react";
import type { Category } from "../../types";

interface Props {
  classroomCategoryData?: Category[];
  offset: number;
  querySuffix: string;
  openDeleteModal: (id: number, title: string) => void;
}

const action = "inline-grid size-8 shrink-0 place-items-center rounded-lg border bg-white transition-colors focus-visible:ring-2 focus-visible:ring-navy700";

export function CategoryTable({ classroomCategoryData, offset, querySuffix, openDeleteModal }: Props) {
  return (
    <table aria-label="Daftar kategori kelas" className="block w-full table-fixed text-left text-sm leading-5 sm:table">
      <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 max-sm:sr-only">
        <tr className="h-10 [&>th]:font-semibold">
          <th scope="col" className="w-16 text-center">No</th>
          <th scope="col" className="w-[25%] xl:w-[22%]">Nama Kategori</th>
          <th scope="col">Deskripsi</th>
          <th scope="col" className="w-28 pr-5 text-right">Aksi</th>
        </tr>
      </thead>
      <tbody className="block sm:table-row-group">
        {!classroomCategoryData?.length ? (
          <tr className="block sm:table-row">
            <td colSpan={4} className="block px-5 py-16 text-center text-slate-500 sm:table-cell">
              <span role="status">{classroomCategoryData ? "Tidak ada kategori kelas tersedia" : "Memuat data kategori kelas..."}</span>
            </td>
          </tr>
        ) : classroomCategoryData.map((category, index) => (
          <tr key={category.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-slate-100 p-4 hover:bg-slate-50/70 sm:table-row sm:h-[68px]">
            <td className="text-center text-slate-500 max-sm:hidden">{offset + index + 1}</td>
            <th scope="row" className="pr-3 font-semibold text-ink [overflow-wrap:anywhere] sm:py-4">
              {category.name}
            </th>
            <td className="col-span-full text-text [overflow-wrap:anywhere] sm:py-4 sm:pr-4">{category.description}</td>
            <td className="col-start-2 row-start-1 sm:pr-5">
              <div className="flex justify-end gap-1.5">
                <Link href={`kategori-kelas/${category.id}/edit${querySuffix}`} aria-label={`Edit kategori ${category.name}`}
                  className={`${action} border-line text-slate-600 hover:border-navy100 hover:bg-navy50 hover:text-navy800`}>
                  <RiEditLine size={16} aria-hidden />
                </Link>
                <button type="button" aria-label={`Hapus kategori ${category.name}`}
                  onClick={() => openDeleteModal(category.id, category.name || "Kategori Kelas")}
                  className={`${action} border-red-200 text-red-600 hover:bg-red-50`}>
                  <RiDeleteBinLine size={16} aria-hidden />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
