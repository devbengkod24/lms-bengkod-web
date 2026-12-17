import type { useKursusContext } from "@/features/shared/kursus/KursusContext";

export function courseNavigationItems(sections: ReturnType<typeof useKursusContext>["sections"], publishedOnly = true) {
  const allItems: { id: number; name: string; type: string; routeType: string }[] = [];
  const sortedSections = [...sections].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  sortedSections.forEach((section) => {
    const isPublished = section.is_published === true || Number(section.is_published) === 1;
    if (publishedOnly && !isPublished) return;

    const isSectionQuiz = section.type?.toUpperCase() === "QUIZ";
    const isSectionAssignment = section.type?.toUpperCase() === "ASSIGNMENT";
    if (isSectionQuiz || isSectionAssignment) {
      // Section top-level yang bukan container (mis. QUIZ/ASSIGNMENT langsung di top-level),
      // jadi dia sendiri yang navigable — bukan isi sub_sections-nya.
      allItems.push({
        id: section.id,
        name: section.name,
        type: isSectionQuiz ? "QUIZ" : "ASSIGNMENT",
        routeType: isSectionQuiz ? "quiz" : "assignment",
      });
      return;
    }
    const sortedSubs = [...(section.sub_sections || [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    sortedSubs.forEach((sub) => {
      allItems.push({
        id: sub.id,
        name: sub.title,
        type: sub.type?.toUpperCase() || "SUB_SECTION",
        routeType: "sub-section",
      });
      const sortedSubSubs = [...(sub.sub_sub_sections || [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      sortedSubSubs.forEach((subSub) => {
        allItems.push({
          id: subSub.id,
          name: subSub.title,
          type: subSub.type?.toUpperCase() || "SUB_SUB_SECTION",
          routeType: "sub-sub-section",
        });
      });
    });
  });

  return allItems;
}
