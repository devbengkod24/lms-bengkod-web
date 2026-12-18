import type { SectionPageState } from "../hooks/useSectionPage";
import { SectionDialog } from "./SectionDialog";

export function AddSectionModal({ page }: { page: SectionPageState }) {
  if (!page.isModalOpen) return null;
  return (
    <SectionDialog title={page.sectionType === "article" ? "Tambah bab" : "Tambah evaluasi"}
      close={page.handleCloseModal} submit={page.handlePostSection}
      value={page.titleSection} onChange={page.setTitleSection} chapter hasFinalQuiz={page.finalQuizSectionId !== null}
      category={page.sectionType} select={page.setSectionType} />
  );
}
