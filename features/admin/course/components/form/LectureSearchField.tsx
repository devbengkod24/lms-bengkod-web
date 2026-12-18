import InputBasic from "@/features/shared/components/InputBasic";
import type { useLectureSearch } from "../../hooks/useLectureSearch";

export function LectureSearchField({ lecture }: { lecture: ReturnType<typeof useLectureSearch> }) {
  return (
    <div className="block relative" ref={lecture.dropdownRef}>
      <InputBasic
        type="text"
        label="Cari Dosen (Lecture)"
        name="searchDosen"
        value={lecture.searchTerm}
        onChange={lecture.handleSearchChange}
        onFocus={lecture.openDropdown}
      />
      {lecture.isDropdownOpen && lecture.searchTerm && lecture.filteredOptions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {lecture.filteredOptions.map((option) => (
            <div
              key={option.id}
              className="cursor-pointer p-2 hover:bg-gray-100"
              onClick={() => lecture.select(option.id, option.name)}
            >
              {option.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
