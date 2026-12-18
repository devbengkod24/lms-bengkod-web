import type { SectionPageState } from "../hooks/useSectionPage";
import { SectionDialog } from "./SectionDialog";

export function AddSubSectionModal({ page }: { page: SectionPageState }) {
  if (!page.isModalSubSectionOpen) return null;
  return (
    <SectionDialog title="Tambah materi" close={page.handleCloseModalSubSection} submit={page.handlePostSubSection}
      value={page.subSectionName} onChange={page.setSubSectionName}
      category={page.subSectionCategory} select={page.setSubSectionCategory} />
  );
}
