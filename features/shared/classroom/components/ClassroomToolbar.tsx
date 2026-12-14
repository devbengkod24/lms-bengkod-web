"use client";

import type { useClassroomList } from "../hooks/useClassroomList";

export function ClassroomToolbar({
  canManage, onAdd, filters: {
    handleSearchChange, statusFilter, setStatusFilter, kategoriFilter, setKategoriFilter, setCurrentPage,
  },
}: {
  canManage: boolean;
  onAdd: () => void;
  filters: ReturnType<typeof useClassroomList>["filters"];
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 sm:gap-2 pb-4 px-2 sm:px-0">

      {/* Search + Filter group */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 w-full sm:w-auto">

        {/* Search */}
        <div className="relative w-full sm:w-auto">
          <div className="absolute inset-y-0 left-0 flex items-center ps-3 pointer-events-none">
            <svg
              className="w-5 h-5 text-neutral3"
              aria-hidden="true"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                clipRule="evenodd"
              ></path>
            </svg>
          </div>
          <input
            type="text"
            id="table-search"
            onChange={handleSearchChange}
            className="block w-full sm:w-[200px] lg:w-[300px] p-2 ps-10 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 text-sm"
            placeholder="Cari Kelas"
          />
        </div>

        {/* Filter: 2 kolom sejajar di mobile, inline di desktop */}
        {canManage && (
          <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full sm:w-auto border border-neutral4 rounded-md p-2 text-xs sm:text-sm
      hover:border-primary1 hover:bg-gray-50
      focus:outline-none focus:ring-2 focus:ring-primary5
      transition-all duration-200 cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Tidak Aktif</option>
            </select>

            <select
              value={kategoriFilter}
              onChange={(e) => {
                setKategoriFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full sm:w-auto border border-neutral4 rounded-md p-2 text-xs sm:text-sm
        hover:border-primary1 hover:bg-gray-50
        focus:outline-none focus:ring-2 focus:ring-primary5
        transition-all duration-200 cursor-pointer"
            >
              <option value="all">Semua Kategori</option>
              <option value="free">Free</option>
              <option value="premium">Premium</option>
            </select>
          </div>
        )}
      </div>

      {/* Tombol Tambah Kelas — full width di mobile */}
      {canManage ? (
        <button
          onClick={onAdd}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
        >
          <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 0 24 24" width="20px">
            <path d="M0 0h24v24H0V0z" fill="none" />
            <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
          </svg>
          <p>Tambah Kelas</p>
        </button>
      ) : (
        <></>
      )}
    </div>
  );
}
