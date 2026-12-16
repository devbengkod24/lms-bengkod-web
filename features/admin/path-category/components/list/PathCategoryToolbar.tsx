import Link from "next/link";
import type { ChangeEvent } from "react";
import { AddIcon, SearchIcon } from "../icons";

interface Props {
  searchTerm: string;
  onSearchChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function PathCategoryToolbar({ searchTerm, onSearchChange }: Props) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:gap-0 items-stretch sm:items-center justify-between pb-4 px-2 sm:px-0">
      <label className="sr-only">Search</label>
      <div className="relative w-full sm:w-auto">
        <div className="absolute inset-y-0 left-0 rtl:inset-r-0 rtl:right-0 flex items-center ps-3 pointer-events-none">
          <SearchIcon />
        </div>
        <input
          type="text"
          id="table-search"
          onChange={onSearchChange}
          value={searchTerm}
          className="block w-full sm:w-[220px] lg:w-[300px] p-2 ps-10 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 text-sm"
          placeholder="Cari Kategori Learning Path"
        />
      </div>
      <Link
        href={"kategori-learning-path/tambah"}
        className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium text-sm sm:text-base rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
      >
        <AddIcon />
        <p>Kategori Learning Path</p>
      </Link>
    </div>
  );
}
