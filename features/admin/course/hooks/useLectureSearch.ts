import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { filterLectures } from "../utils/courseForm";
import type { LectureOption } from "../types";

export function useLectureSearch(onSelect: (id: number) => void) {
  const [options, setOptions] = useState<LectureOption[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setIsDropdownOpen(true);
  };

  const select = (id: number, name: string) => {
    onSelect(id);
    setSearchTerm(name);
    setIsDropdownOpen(false);
  };

  return {
    setOptions,
    searchTerm,
    setSearchTerm,
    isDropdownOpen,
    closeDropdown: () => setIsDropdownOpen(false),
    openDropdown: () => setIsDropdownOpen(true),
    dropdownRef,
    filteredOptions: filterLectures(options, searchTerm),
    handleSearchChange,
    select,
  };
}
