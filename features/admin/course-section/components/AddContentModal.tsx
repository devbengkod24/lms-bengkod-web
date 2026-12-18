import type { SectionPageState } from "../hooks/useSectionPage";
import { SectionDialog } from "./SectionDialog";

export function AddContentModal({ page }: { page: SectionPageState }) {
  if (!page.isModalSubSubSectionOpen) return null;
  return (
    <SectionDialog title="Tambah subtopik" close={page.handleCloseModalSubSubSection} submit={page.handlePostSubSubSection}
      value={page.subSubSectionName} onChange={page.setSubSubSectionName}
      category={page.subSubSectionCategory} select={page.setSubSubSectionCategory} />
  );
}
