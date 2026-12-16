"use client";

import { useEffect, useState } from "react";
import { getCourseSections, getSubSubSectionDetail, getDetailExam, getHistoriesExam } from "../services/article";
import type { ArticleSections, ExamHistory } from "../types/article";

export function useCourseArticle(idKursus: number, idArtikel: number) {
  const [listArticles, setListArticles] = useState({
    id: 1,
    title: "",
    course_progress: 0,
    sections: [] as ArticleSections
  });
  const [detailArticle, setDetailArticle] = useState({
    id: 0,
    section_id: 0,
    title: "",
    content: "",
    sort_order: 0,
    next: null,
    prev: null,
  });

  const [detailExam, setDetailExam] = useState({
    id: 0,
    name: "",
    description: "",
  });

  const [historiesExam, setHistoriesExam] = useState<ExamHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [contentMode, setContentMode] = useState<"article" | "exam" | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    async function fetchData() {
      try {

        // Fetch 3-level course structure
        const responseSections = await getCourseSections(idKursus);

        const sectionsData = responseSections.data?.sections || responseSections.sections || [];

        // Transform to match existing structure for sidebar
        if (!active) return;
        setListArticles({
          id: idKursus,
          title: responseSections.data?.course?.title || responseSections.course?.title || "Course",
          course_progress: responseSections.data?.course_progress || 0,
          sections: sectionsData.map((section: any) => ({
            id: section.id,
            name: section.title || section.name,
            type: section.type,
            is_published: section.is_published,
            sort_order: section.sort_order,
            sub_sections: (section.sub_sections || []).map((sub: any) => ({
              id: sub.id,
              title: sub.title,
              sort_order: sub.sort_order,
              completed: sub.is_completed ?? sub.completed ?? false,
              type: sub.type,
              sub_sub_sections: (sub.sub_sub_sections || []).map((subSub: any) => ({
                id: subSub.id,
                title: subSub.title,
                sort_order: subSub.sort_order,
                completed: subSub.is_completed ?? subSub.completed ?? false,
                type: subSub.type,
              })),
            })),
          })),
        });

        // Fetch content detail if idArtikel is provided
        if (idArtikel != 0) {
          setContentMode("article");
          const responseDetail = await getSubSubSectionDetail(idKursus, idArtikel);
          const detailData = responseDetail.data || responseDetail;

          // Build prev/next navigation from all items
          const allItems: { id: number; name: string; type: string }[] = [];
          sectionsData.forEach((section: any) => {
            (section.sub_sections || []).forEach((sub: any) => {
              allItems.push({ id: sub.id, name: sub.title, type: sub.type });
              (sub.sub_sub_sections || []).forEach((subSub: any) => {
                allItems.push({ id: subSub.id, name: subSub.title, type: subSub.type });
              });
            });
          });

          const currentIndex = allItems.findIndex((a) => a.id === idArtikel);
          const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
          const nextItem = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

          // Extract content from builder_fields (for article type, content is in richtext field)
          let content = "";
          if (detailData.builder_fields) {
            const richtextField = detailData.builder_fields.find(
              (f: any) => f.type === "richtext"
            );
            content = richtextField?.content || "";
          }

          if (!active) return;
          setDetailArticle({
            id: detailData.id,
            section_id: detailData.section_id,
            title: detailData.title,
            content: content,
            sort_order: detailData.sort_order,
            prev: prevItem ? { id: prevItem.id, name: prevItem.name } : null,
            next: nextItem ? { id: nextItem.id, name: nextItem.name } : null,
          });
        } else {
          setContentMode("exam");
          const responseDetailExam = await getDetailExam(idKursus);
          if (!active) return;
          setDetailExam(responseDetailExam.data ?? null);
          const responseHistoriesExam = await getHistoriesExam(idKursus);
          if (active) setHistoriesExam(responseHistoriesExam.data ?? []);
        }
      } catch {
        if (active) setFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchData();
    return () => { active = false; };
  }, [idKursus, idArtikel, attempt]);

  return { listArticles, detailArticle, detailExam, historiesExam, contentMode, loading, failed, retry: () => setAttempt(value => value + 1) };
}
