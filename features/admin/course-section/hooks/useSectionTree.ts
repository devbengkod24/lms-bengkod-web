import { useEffect, useState } from "react";
import { loadSectionTree } from "../services/sectionService";
import { mapApiToSections } from "../utils/sectionMapping";
import type { ApiSection, Section } from "../types";

const errorStatus = (error: unknown): number | undefined => {
  const value = error as { status?: number; response?: { status?: number } } | null;
  return value?.response?.status || value?.status;
};

// Satu state pohon: sub-section dan konten dibaca dari section.subSections.
export function useSectionTree(courseId: string) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [finalQuizSectionId, setFinalQuizSectionId] = useState<number | null>(null);
  const [courseTitle, setCourseTitle] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<number, boolean>>({});
  const [expandedSubSections, setExpandedSubSections] = useState<Record<string, boolean>>({});

  // 404 berarti kursus belum punya section (kosong, bukan galat).
  const fetchData = async () => {
    try {
      const tree = await loadSectionTree(courseId);
      setCourseTitle(tree.courseTitle);
      setFinalQuizSectionId(tree.finalQuizSectionId);
      if (!tree.apiSections || !Array.isArray(tree.apiSections)) {
        throw new Error("Invalid API response");
      }
      setSections(mapApiToSections(tree.apiSections as ApiSection[]));
      setIsLoading(false);
    } catch (err) {
      if (errorStatus(err) === 404) {
        setError(null);
      } else {
        setError((err as { message?: string } | null)?.message ?? "Gagal memuat data section");
      }
      setSections([]);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    isLoading, error, sections, setSections, finalQuizSectionId, courseTitle, fetchData,
    expandedSections, setExpandedSections, expandedSubSections, setExpandedSubSections,
    handleToggleSection: (sid: number) => setExpandedSections((prev) => ({ ...prev, [sid]: !prev[sid] })),
    handleToggleSubSection: (key: string) => setExpandedSubSections((prev) => ({ ...prev, [key]: !prev[key] })),
  };
}

export type SectionTreeState = ReturnType<typeof useSectionTree>;
