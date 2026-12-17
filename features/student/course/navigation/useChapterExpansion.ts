"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
import type { Section } from "./types";

export function useChapterExpansion(courseId: string, sections: Section[], currentArticleId?: number) {
  const pathname = usePathname();
  const pathParts = pathname.split("/");
  const currentType = pathParts[3] || "";
  const currentIdFromUrl = pathParts[4] ? Number(pathParts[4]) : 0;

  const [isStudent, setIsStudent] = useState(false);
  const storageSectionKey = courseId ? `bengkod_expanded_sections_${courseId}` : null;
  const storageSubSectionKey = courseId ? `bengkod_expanded_subs_${courseId}` : null;

  // Initialize with SSR-safe initial state based on active URL
  const [expandedSections, setExpandedSections] = useState<Set<number>>(() => {
    const set = new Set<number>();
    if (!currentIdFromUrl || !sections) return set;
    for (const section of sections) {
      if (section.id === currentIdFromUrl) {
        set.add(section.id);
        break;
      }
      for (const sub of section.sub_sections || []) {
        if (sub.id === currentIdFromUrl || sub.sub_sub_sections?.some((ss) => ss.id === currentIdFromUrl)) {
          set.add(section.id);
          break;
        }
      }
    }
    return set;
  });

  const [expandedSubSections, setExpandedSubSections] = useState<Set<number>>(() => {
    const set = new Set<number>();
    if (!currentIdFromUrl || !sections) return set;
    for (const section of sections) {
      for (const sub of section.sub_sections || []) {
        if (sub.id === currentIdFromUrl || sub.sub_sub_sections?.some((ss) => ss.id === currentIdFromUrl)) {
          set.add(sub.id);
          break;
        }
      }
    }
    return set;
  });

  const saveExpandedSections = (newSet: Set<number>) => {
    if (typeof window !== "undefined" && storageSectionKey) {
      try {
        localStorage.setItem(storageSectionKey, JSON.stringify(Array.from(newSet)));
      } catch (e) { }
    }
  };

  const saveExpandedSubSections = (newSet: Set<number>) => {
    if (typeof window !== "undefined" && storageSubSectionKey) {
      try {
        localStorage.setItem(storageSubSectionKey, JSON.stringify(Array.from(newSet)));
      } catch (e) { }
    }
  };

  // Hydrate saved expanded states from localStorage after client mount (prevents SSR hydration mismatch)
  useEffect(() => {
    if (storageSectionKey) {
      try {
        const saved = localStorage.getItem(storageSectionKey);
        if (saved) {
          const arr = JSON.parse(saved);
          if (Array.isArray(arr) && arr.length > 0) {
            setExpandedSections((prev) => new Set([...prev, ...arr]));
          }
        }
      } catch (e) { }
    }
    if (storageSubSectionKey) {
      try {
        const saved = localStorage.getItem(storageSubSectionKey);
        if (saved) {
          const arr = JSON.parse(saved);
          if (Array.isArray(arr) && arr.length > 0) {
            setExpandedSubSections((prev) => new Set([...prev, ...arr]));
          }
        }
      } catch (e) { }
    }
  }, [storageSectionKey, storageSubSectionKey]);

  useEffect(() => {
    const userRole = Cookies.get("user_role") || "unknown";
    setIsStudent(userRole === "student");
  }, []);

  // Auto-expand active section and subsection whenever URL or sections change
  useEffect(() => {
    const targetId = currentIdFromUrl || currentArticleId;
    if (!targetId || !sections || sections.length === 0) return;

    for (const section of sections) {
      if (section.id === targetId) {
        setExpandedSections((prev) => {
          if (prev.has(section.id)) return prev;
          const next = new Set(prev);
          next.add(section.id);
          saveExpandedSections(next);
          return next;
        });
        return;
      }
      for (const sub of section.sub_sections || []) {
        if (sub.id === targetId) {
          setExpandedSections((prev) => {
            const next = new Set(prev);
            next.add(section.id);
            saveExpandedSections(next);
            return next;
          });
          setExpandedSubSections((prev) => {
            const next = new Set(prev);
            next.add(sub.id);
            saveExpandedSubSections(next);
            return next;
          });
          return;
        }
        const hasChild = sub.sub_sub_sections?.some((ss) => ss.id === targetId);
        if (hasChild) {
          setExpandedSections((prev) => {
            const next = new Set(prev);
            next.add(section.id);
            saveExpandedSections(next);
            return next;
          });
          setExpandedSubSections((prev) => {
            const next = new Set(prev);
            next.add(sub.id);
            saveExpandedSubSections(next);
            return next;
          });
          return;
        }
      }
    }
  }, [currentIdFromUrl, currentArticleId, sections, storageSectionKey, storageSubSectionKey]);

  const toggleSection = (sectionId: number) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) next.delete(sectionId);
      else next.add(sectionId);
      saveExpandedSections(next);
      return next;
    });
  };

  const toggleSubSection = (subSectionId: number) => {
    setExpandedSubSections((prev) => {
      const next = new Set(prev);
      if (next.has(subSectionId)) next.delete(subSectionId);
      else next.add(subSectionId);
      saveExpandedSubSections(next);
      return next;
    });
  };

  function keepOpen(sectionId: number, subId?: number) {
    setExpandedSections((previous) => {
      const next = new Set(previous).add(sectionId);
      saveExpandedSections(next);
      return next;
    });
    if (subId !== undefined) {
      setExpandedSubSections((previous) => {
        const next = new Set(previous).add(subId);
        saveExpandedSubSections(next);
        return next;
      });
    }
  }

  return { currentType, currentIdFromUrl, isStudent, expandedSections, expandedSubSections, toggleSection, toggleSubSection, keepOpen };
}
