"use client";

import { RiArrowDownSLine } from "@remixicon/react";
import type { useLectureSearch } from "../../hooks/useLectureSearch";
import { field, label } from "../styles";

export function LectureSearchField({ lecture }: { lecture: ReturnType<typeof useLectureSearch> }) {
  const showResults = lecture.isDropdownOpen && Boolean(lecture.searchTerm);
  return (
    <div className="relative" ref={lecture.dropdownRef}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) lecture.closeDropdown(); }}
      onKeyDown={event => {
        if (event.key === "Escape") {
          lecture.dropdownRef.current?.querySelector("input")?.focus();
          lecture.closeDropdown();
        }
      }}>
      <label className={label} htmlFor="searchDosen">Cari dosen pengampu *</label>
      <div className="relative">
        <input id="searchDosen" name="searchDosen" autoComplete="off" placeholder="Ketik nama dosen"
          className={`${field} pr-10`} value={lecture.searchTerm} onChange={lecture.handleSearchChange}
          onFocus={lecture.openDropdown} onClick={lecture.openDropdown} />
        <RiArrowDownSLine size={18} aria-hidden className="pointer-events-none absolute right-3 top-3 text-muted-foreground" />
      </div>
      {showResults && (
        <div className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-line bg-white p-1 text-sm shadow-lg">
          {lecture.filteredOptions.length ? lecture.filteredOptions.map(option => (
            <button type="button" key={option.id}
              className="block min-h-11 w-full cursor-pointer rounded-md px-3 text-left text-text hover:bg-navy50 focus-visible:bg-navy50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy700"
              onClick={() => {
                lecture.dropdownRef.current?.querySelector("input")?.focus();
                lecture.select(option.id, option.name);
              }}>
              {option.name}
            </button>
          )) : <p role="status" className="p-3 !text-sm text-muted-foreground">Tidak ada hasil. Coba nama lain.</p>}
        </div>
      )}
    </div>
  );
}
