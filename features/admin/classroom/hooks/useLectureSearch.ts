"use client";

import { useEffect, useRef, useState } from "react";
import type { SelectLecture } from "@/app/interface/SelectData";

export function useLectureSearch(selectLectureApi: SelectLecture[]) {
  const [lectureSearch, setLectureSearch] = useState("");
  const [showLectureDropdown, setShowLectureDropdown] = useState(false);
  const lectureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        lectureRef.current &&
        !lectureRef.current.contains(event.target as Node)
      ) {
        setShowLectureDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredLectures = selectLectureApi.filter((l) =>
    l.name.toLowerCase().includes(lectureSearch.toLowerCase())
  );

  return { lectureSearch, setLectureSearch, showLectureDropdown, setShowLectureDropdown, lectureRef, filteredLectures };
}
